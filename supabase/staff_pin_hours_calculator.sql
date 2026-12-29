-- 4-Digit PIN Hours Calculator: private per-restaurant kiosk settings, employee PIN codes, and clock-in/out time entries.

alter table public.staff_members
  add column if not exists pin_code text;

alter table public.staff_members
  drop constraint if exists staff_members_pin_code_check;

alter table public.staff_members
  add constraint staff_members_pin_code_check
  check (pin_code is null or pin_code ~ '^[0-9]{4}$');

create table if not exists public.staff_clock_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  kiosk_token text not null unique check (length(kiosk_token) between 24 and 64),
  restaurant_name text not null default '' check (length(restaurant_name) <= 120),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.staff_time_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  member_id uuid not null,
  work_date date not null check (work_date between '2025-01-01' and '2035-12-31'),
  clock_in_at timestamptz not null default now(),
  clock_out_at timestamptz,
  duration_minutes integer,
  source text not null default 'pin_kiosk' check (source in ('pin_kiosk', 'manual')),
  notes text not null default '' check (length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (member_id, user_id) references public.staff_members(id, user_id) on delete cascade,
  check (clock_out_at is null or clock_out_at >= clock_in_at),
  check (duration_minutes is null or duration_minutes >= 0)
);

-- Guarantees an employee cannot have more than one open shift at a time.
create unique index if not exists staff_time_entries_one_open_per_member
  on public.staff_time_entries (user_id, member_id)
  where clock_out_at is null;

create index if not exists staff_time_entries_owner_date
  on public.staff_time_entries (user_id, work_date desc, clock_in_at desc);

create index if not exists staff_time_entries_member_date
  on public.staff_time_entries (member_id, user_id, work_date desc);

-- Strict Row-Level Security: completely private to each subscribed restaurant owner.
do $$
declare
  t text;
begin
  foreach t in array array['staff_clock_settings', 'staff_time_entries'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists workspace_owner on public.%I', t);
    execute format(
      'create policy workspace_owner on public.%I for all to authenticated using ((select auth.uid()) = user_id and exists (select 1 from public.subscriptions where user_id = (select auth.uid()) and status in (''active'', ''trialing''))) with check ((select auth.uid()) = user_id and exists (select 1 from public.subscriptions where user_id = (select auth.uid()) and status in (''active'', ''trialing'')))',
      t
    );
  end loop;
end $$;

-- Enable Supabase Realtime so tablet kiosk punches appear immediately in the owner dashboard.
do $$
declare
  t text;
begin
  foreach t in array array['staff_clock_settings', 'staff_time_entries'] loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
