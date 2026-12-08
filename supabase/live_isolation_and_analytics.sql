-- Phase 1 & Phase 2: Multi-Tenant URL Uniqueness, Composite-FK Tenant Isolation,
-- Performance Indexing, Kitchen/Customer Telemetry & Cached Live Monthly Analytics.
-- Depends on live_table_service.sql.

-- ============================================================================
-- 1. Case-insensitive unique URL identifiers & permanent slug history protection
-- ============================================================================

create unique index if not exists live_venues_slug_lower_uidx
  on public.live_venues (lower(slug));

create unique index if not exists live_tables_token_lower_uidx
  on public.live_tables (lower(token));

-- Composite unique keys on parent tables so child FKs enforce strict tenant isolation at the DB layer
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'live_venues_id_user_uniq'
  ) then
    alter table public.live_venues add constraint live_venues_id_user_uniq unique (id, user_id);
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'live_tables_id_venue_user_uniq'
  ) then
    alter table public.live_tables add constraint live_tables_id_venue_user_uniq unique (id, venue_id, user_id);
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'live_sessions_id_venue_user_uniq'
  ) then
    alter table public.live_sessions add constraint live_sessions_id_venue_user_uniq unique (id, venue_id, user_id);
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'live_orders_id_venue_user_uniq'
  ) then
    alter table public.live_orders add constraint live_orders_id_venue_user_uniq unique (id, venue_id, user_id);
  end if;
end $$;

create table if not exists public.live_venue_slug_history (
  slug_lower text primary key check (slug_lower ~ '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$'),
  venue_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint live_venue_slug_history_venue_fk
    foreign key (venue_id, user_id) references public.live_venues(id, user_id) on delete cascade
);

create index if not exists live_venue_slug_history_venue_user_idx
  on public.live_venue_slug_history (venue_id, user_id);
create index if not exists live_venue_slug_history_user_idx
  on public.live_venue_slug_history (user_id);

-- Seed existing venues into slug history
insert into public.live_venue_slug_history (slug_lower, venue_id, user_id)
select lower(slug), id, user_id
from public.live_venues
on conflict (slug_lower) do nothing;

-- Trigger ensuring slugs are always lowercase, permanently reserved to their original venue, and never hijacked
create or replace function public.live_enforce_venue_slug_ownership()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner_venue uuid;
begin
  new.slug := lower(trim(new.slug));

  select venue_id
    into v_owner_venue
    from public.live_venue_slug_history
   where slug_lower = new.slug;

  if v_owner_venue is not null and v_owner_venue <> new.id then
    raise exception 'Venue slug "%" is already reserved by another restaurant.', new.slug
      using errcode = '23505';
  end if;

  return new;
end $$;

create or replace function public.live_record_venue_slug_history()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.live_venue_slug_history (slug_lower, venue_id, user_id)
  values (lower(new.slug), new.id, new.user_id)
  on conflict (slug_lower) do nothing;
  return new;
end $$;

revoke all on function public.live_enforce_venue_slug_ownership() from public, anon, authenticated;
revoke all on function public.live_record_venue_slug_history() from public, anon, authenticated;

drop trigger if exists trg_live_venues_slug_ownership on public.live_venues;
create trigger trg_live_venues_slug_ownership
  before insert or update of slug on public.live_venues
  for each row execute function public.live_enforce_venue_slug_ownership();

drop trigger if exists trg_live_venues_slug_history on public.live_venues;
create trigger trg_live_venues_slug_history
  after insert or update of slug on public.live_venues
  for each row execute function public.live_record_venue_slug_history();

-- Normalize table token to lowercase on write
create or replace function public.live_normalize_table_token()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.token := lower(trim(new.token));
  return new;
end $$;

revoke all on function public.live_normalize_table_token() from public, anon, authenticated;

drop trigger if exists trg_live_tables_normalize_token on public.live_tables;
create trigger trg_live_tables_normalize_token
  before insert or update of token on public.live_tables
  for each row execute function public.live_normalize_table_token();

-- ============================================================================
-- 2. Phase 2 Telemetry & Immutable Financial Snapshot Columns
-- ============================================================================

-- Session telemetry (table/floor snapshots & cumulative waiter response metrics)
alter table public.live_sessions
  add column if not exists table_number text not null default '',
  add column if not exists floor_name text not null default 'Main Floor',
  add column if not exists waiter_call_count integer not null default 0 check (waiter_call_count >= 0),
  add column if not exists waiter_ack_count integer not null default 0 check (waiter_ack_count >= 0),
  add column if not exists total_waiter_response_sec integer not null default 0 check (total_waiter_response_sec >= 0);

update public.live_sessions s
   set table_number = t.table_number,
       floor_name = t.floor_name
  from public.live_tables t
 where t.id = s.table_id
   and s.table_number = '';

-- Order kitchen preparation lifecycle timestamps & sales channel
alter table public.live_orders
  add column if not exists order_source text not null default 'guest_qr_nfc'
    check (order_source in ('guest_qr_nfc', 'staff_manual')),
  add column if not exists handled_by_name text not null default ''
    check (length(handled_by_name) <= 80),
  add column if not exists accepted_at timestamptz,
  add column if not exists preparing_started_at timestamptz,
  add column if not exists ready_at timestamptz,
  add column if not exists served_at timestamptz,
  add column if not exists declined_at timestamptz;

-- Denormalized immutable sales & tax snapshot on order items for fast, accurate monthly analytics
alter table public.live_order_items
  add column if not exists venue_id uuid,
  add column if not exists session_id uuid,
  add column if not exists table_id uuid,
  add column if not exists category text not null default 'Other',
  add column if not exists vat_rate numeric(5, 2) check (vat_rate is null or (vat_rate >= 0 and vat_rate <= 100)),
  add column if not exists net_total numeric(14, 2),
  add column if not exists vat_amount numeric(14, 2),
  add column if not exists prep_target_minutes numeric(10, 2) check (prep_target_minutes is null or prep_target_minutes >= 0),
  add column if not exists created_at timestamptz not null default now();

update public.live_order_items i
   set venue_id = o.venue_id,
       session_id = o.session_id,
       table_id = o.table_id,
       created_at = o.created_at
  from public.live_orders o
 where o.id = i.order_id
   and i.venue_id is null;

alter table public.live_order_items
  alter column venue_id set not null;

-- ============================================================================
-- 3. Composite Tenant-Isolation Foreign Keys across all Live child tables
-- ============================================================================

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'live_tables_venue_user_fk') then
    alter table public.live_tables
      add constraint live_tables_venue_user_fk
      foreign key (venue_id, user_id) references public.live_venues(id, user_id) on delete cascade;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'live_sessions_table_venue_user_fk') then
    alter table public.live_sessions
      add constraint live_sessions_table_venue_user_fk
      foreign key (table_id, venue_id, user_id) references public.live_tables(id, venue_id, user_id) on delete cascade;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'live_orders_session_venue_user_fk') then
    alter table public.live_orders
      add constraint live_orders_session_venue_user_fk
      foreign key (session_id, venue_id, user_id) references public.live_sessions(id, venue_id, user_id) on delete cascade;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'live_orders_table_venue_user_fk') then
    alter table public.live_orders
      add constraint live_orders_table_venue_user_fk
      foreign key (table_id, venue_id, user_id) references public.live_tables(id, venue_id, user_id) on delete cascade;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'live_order_items_order_venue_user_fk') then
    alter table public.live_order_items
      add constraint live_order_items_order_venue_user_fk
      foreign key (order_id, venue_id, user_id) references public.live_orders(id, venue_id, user_id) on delete cascade;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'live_kit_requests_venue_user_fk') then
    alter table public.live_kit_requests
      add constraint live_kit_requests_venue_user_fk
      foreign key (venue_id, user_id) references public.live_venues(id, user_id) on delete cascade;
  end if;
end $$;

-- ============================================================================
-- 4. Append-Only Customer & Service Behavior Telemetry Table (live_events)
-- ============================================================================

create table if not exists public.live_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  venue_id uuid not null,
  table_id uuid,
  session_id uuid,
  event_type text not null check (
    event_type in (
      'hub_open',
      'menu_view',
      'wifi_copy',
      'review_click',
      'order_placed',
      'waiter_called',
      'waiter_acked',
      'bill_requested',
      'session_paid',
      'session_closed'
    )
  ),
  meta jsonb not null default '{}'::jsonb check (jsonb_typeof(meta) = 'object'),
  created_at timestamptz not null default now(),
  constraint live_events_venue_user_fk
    foreign key (venue_id, user_id) references public.live_venues(id, user_id) on delete cascade,
  constraint live_events_table_venue_user_fk
    foreign key (table_id, venue_id, user_id) references public.live_tables(id, venue_id, user_id) on delete set null (table_id),
  constraint live_events_session_venue_user_fk
    foreign key (session_id, venue_id, user_id) references public.live_sessions(id, venue_id, user_id) on delete set null (session_id)
);

-- ============================================================================
-- 5. Cached Monthly Live Analytics Snapshots (for instant historical periods)
-- ============================================================================

create table if not exists public.live_analytics_snapshots (
  user_id uuid not null references auth.users(id) on delete cascade,
  venue_id uuid not null,
  period text not null check (period ~ '^202[567]-(0[1-9]|1[0-2])$'),
  report jsonb not null,
  insights jsonb not null,
  source_order_count integer not null default 0 check (source_order_count >= 0),
  computed_at timestamptz not null default now(),
  primary key (user_id, period),
  constraint live_analytics_snapshots_venue_user_fk
    foreign key (venue_id, user_id) references public.live_venues(id, user_id) on delete cascade
);

-- ============================================================================
-- 6. High-Performance Analytics & Tenant Composite Covering Indexes
-- ============================================================================

create index if not exists live_tables_venue_user_idx
  on public.live_tables (venue_id, user_id);

create index if not exists live_sessions_user_opened_idx
  on public.live_sessions (user_id, opened_at desc);

create index if not exists live_sessions_table_venue_user_idx
  on public.live_sessions (table_id, venue_id, user_id);

create index if not exists live_orders_user_created_idx
  on public.live_orders (user_id, created_at desc);

create index if not exists live_orders_session_venue_user_idx
  on public.live_orders (session_id, venue_id, user_id);

create index if not exists live_orders_table_venue_user_idx
  on public.live_orders (table_id, venue_id, user_id);

create index if not exists live_order_items_user_created_idx
  on public.live_order_items (user_id, created_at desc);

create index if not exists live_order_items_order_venue_user_idx
  on public.live_order_items (order_id, venue_id, user_id);

create index if not exists live_kit_requests_venue_user_idx
  on public.live_kit_requests (venue_id, user_id);

create index if not exists live_events_user_created_idx
  on public.live_events (user_id, created_at desc);

create index if not exists live_events_venue_user_idx
  on public.live_events (venue_id, user_id);

create index if not exists live_events_venue_type_created_idx
  on public.live_events (venue_id, event_type, created_at desc);

create index if not exists live_events_table_venue_user_idx
  on public.live_events (table_id, venue_id, user_id);

create index if not exists live_events_session_venue_user_idx
  on public.live_events (session_id, venue_id, user_id);

create index if not exists live_analytics_snapshots_venue_user_idx
  on public.live_analytics_snapshots (venue_id, user_id);

-- ============================================================================
-- 7. Row-Level Security on New Tables (strict subscriber isolation, no anon)
-- ============================================================================

do $$
declare
  t text;
begin
  foreach t in array array[
    'live_venue_slug_history',
    'live_events',
    'live_analytics_snapshots'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists live_owner on public.%I', t);
    execute format(
      'create policy live_owner on public.%I for all to authenticated using ((select auth.uid()) = user_id and exists (select 1 from public.subscriptions s where s.user_id = (select auth.uid()) and s.status in (''active'', ''trialing''))) with check ((select auth.uid()) = user_id and exists (select 1 from public.subscriptions s where s.user_id = (select auth.uid()) and s.status in (''active'', ''trialing'')))',
      t
    );
  end loop;
end $$;
