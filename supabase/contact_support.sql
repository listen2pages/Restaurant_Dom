-- Harden, enrich, and index public.contact so all support & sales forms across the app save cleanly to Supabase.

alter table public.contact
  add column if not exists name text,
  add column if not exists subject text,
  add column if not exists source text,
  add column if not exists locale text;

create index if not exists contact_user_id_idx
  on public.contact (user_id);

create index if not exists contact_created_at_idx
  on public.contact (created_at desc);

alter table public.contact enable row level security;

grant insert on public.contact to anon;
grant select, insert on public.contact to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

drop policy if exists "Allow anonymous inserts" on public.contact;
create policy "Allow anonymous inserts"
  on public.contact
  for insert
  to anon
  with check (user_id is null);

drop policy if exists "Allow authenticated users to insert contact requests" on public.contact;
create policy "Allow authenticated users to insert contact requests"
  on public.contact
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can see their own contact requests" on public.contact;
create policy "Users can see their own contact requests"
  on public.contact
  for select
  to authenticated
  using ((select auth.uid()) = user_id);
