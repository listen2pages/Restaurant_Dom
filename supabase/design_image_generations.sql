-- Per-account AI design image generation quota enforcement.
-- Free authenticated accounts get strictly 1 generation total.
-- Active/trialing Restaurant Dom subscribers get a daily safety quota.

create table if not exists public.design_image_generations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_count integer not null default 0 check (total_count >= 0),
  daily_date date not null default (now() at time zone 'utc')::date,
  daily_count integer not null default 0 check (daily_count >= 0),
  last_slug text,
  updated_at timestamptz not null default now()
);

alter table public.design_image_generations enable row level security;
revoke all on public.design_image_generations from anon;
grant select on public.design_image_generations to authenticated;

drop policy if exists design_image_generations_owner_select on public.design_image_generations;
create policy design_image_generations_owner_select
  on public.design_image_generations for select to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.claim_design_generation(
  p_daily_limit integer default 20,
  p_slug text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
  v_subscribed boolean := false;
  v_row public.design_image_generations%rowtype;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  select exists (
    select 1
      from public.subscriptions s
     where s.user_id = v_user
       and s.status in ('active', 'trialing')
  ) into v_subscribed;

  insert into public.design_image_generations (user_id, total_count, daily_date, daily_count, last_slug, updated_at)
  values (v_user, 0, v_today, 0, null, now())
  on conflict (user_id) do nothing;

  select *
    into v_row
    from public.design_image_generations
   where user_id = v_user
   for update;

  if not v_subscribed then
    if v_row.total_count >= 1 then
      return jsonb_build_object(
        'allowed', false,
        'subscribed', false,
        'used', v_row.total_count,
        'limit', 1
      );
    end if;

    update public.design_image_generations
       set total_count = v_row.total_count + 1,
           daily_count = case when v_row.daily_date = v_today then v_row.daily_count + 1 else 1 end,
           daily_date = v_today,
           last_slug = left(coalesce(p_slug, ''), 120),
           updated_at = now()
     where user_id = v_user
     returning * into v_row;

    return jsonb_build_object(
      'allowed', true,
      'subscribed', false,
      'used', v_row.total_count,
      'limit', 1
    );
  end if;

  if v_row.daily_date = v_today and v_row.daily_count >= greatest(1, p_daily_limit) then
    return jsonb_build_object(
      'allowed', false,
      'subscribed', true,
      'used', v_row.daily_count,
      'limit', greatest(1, p_daily_limit)
    );
  end if;

  update public.design_image_generations
     set total_count = v_row.total_count + 1,
         daily_count = case when v_row.daily_date = v_today then v_row.daily_count + 1 else 1 end,
         daily_date = v_today,
         last_slug = left(coalesce(p_slug, ''), 120),
         updated_at = now()
   where user_id = v_user
   returning * into v_row;

  return jsonb_build_object(
    'allowed', true,
    'subscribed', true,
    'used', v_row.daily_count,
    'limit', greatest(1, p_daily_limit)
  );
end;
$$;

create or replace function public.refund_design_generation()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    return;
  end if;

  update public.design_image_generations
     set total_count = greatest(0, total_count - 1),
         daily_count = greatest(0, daily_count - 1),
         updated_at = now()
   where user_id = v_user;
end;
$$;

revoke all on function public.claim_design_generation(integer, text) from public, anon;
grant execute on function public.claim_design_generation(integer, text) to authenticated;

revoke all on function public.refund_design_generation() from public, anon;
grant execute on function public.refund_design_generation() to authenticated;
