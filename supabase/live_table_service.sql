-- Live Table Ordering, Interactive Floor Plan, KDS & NFC/QR Starter Kit Requests.
-- Depends on 00_initial_core_schema.sql (public.subscriptions) and editable_kitchen_workspace.sql (public.kitchen_items).

create or replace function public.live_touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end $$;

revoke all on function public.live_touch_updated_at() from public, anon, authenticated;

create table if not exists public.live_venues (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$'),
  name text not null default 'My Restaurant' check (length(trim(name)) between 1 and 120),
  tagline text not null default 'Tap. Eat. Repeat.' check (length(tagline) <= 160),
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  logo_path text,
  cover_path text,
  wifi_ssid text not null default '' check (length(wifi_ssid) <= 120),
  wifi_password text not null default '' check (length(wifi_password) <= 120),
  review_url text not null default '' check (length(review_url) <= 500),
  instagram_url text not null default '' check (length(instagram_url) <= 300),
  facebook_url text not null default '' check (length(facebook_url) <= 300),
  tiktok_url text not null default '' check (length(tiktok_url) <= 300),
  floors text[] not null default array['Main Floor']::text[] check (cardinality(floors) between 1 and 10),
  floor_elements jsonb not null default '[]'::jsonb check (jsonb_typeof(floor_elements) = 'array'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.live_tables (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  venue_id uuid not null references public.live_venues(id) on delete cascade,
  table_number text not null check (length(trim(table_number)) between 1 and 20),
  label text not null default '' check (length(label) <= 60),
  token text not null unique check (token ~ '^[a-z0-9][a-z0-9-]{4,38}[a-z0-9]$'),
  seats integer not null default 4 check (seats between 1 and 24),
  shape text not null default 'round' check (shape in ('round', 'square', 'rect')),
  floor_name text not null default 'Main Floor' check (length(trim(floor_name)) between 1 and 60),
  pos_x numeric(6, 2) not null default 50 check (pos_x between 0 and 100),
  pos_y numeric(6, 2) not null default 50 check (pos_y between 0 and 100),
  width numeric(6, 2) not null default 12 check (width between 6 and 32),
  height numeric(6, 2) not null default 14 check (height between 6 and 32),
  status text not null default 'available' check (status in ('available', 'reserved', 'occupied', 'blocked')),
  reserved_name text not null default '' check (length(reserved_name) <= 100),
  reserved_time text not null default '' check (length(reserved_time) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (venue_id, table_number)
);

create index if not exists live_tables_user_idx on public.live_tables (user_id);
create index if not exists live_tables_venue_floor_idx on public.live_tables (venue_id, floor_name);

create table if not exists public.live_menu_controls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dish_id uuid not null,
  is_sold_out boolean not null default false,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, dish_id),
  foreign key (dish_id, user_id) references public.kitchen_items(id, user_id) on delete cascade
);

create index if not exists live_menu_controls_dish_user_idx on public.live_menu_controls (dish_id, user_id);

create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  venue_id uuid not null references public.live_venues(id) on delete cascade,
  table_id uuid not null references public.live_tables(id) on delete cascade,
  session_code text not null default replace(gen_random_uuid()::text, '-', ''),
  guest_count integer not null default 2 check (guest_count between 1 and 30),
  status text not null default 'open' check (status in ('open', 'bill_requested', 'paid', 'closed')),
  waiter_called_at timestamptz,
  waiter_ack_at timestamptz,
  waiter_ack_note text not null default '' check (length(waiter_ack_note) <= 200),
  bill_requested_at timestamptz,
  paid_at timestamptz,
  payment_method text not null default 'counter' check (payment_method in ('counter', 'cash', 'card')),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  updated_at timestamptz not null default now()
);

create unique index if not exists live_sessions_active_table_uidx
  on public.live_sessions (table_id)
  where status in ('open', 'bill_requested', 'paid');

create index if not exists live_sessions_user_status_idx on public.live_sessions (user_id, status);
create index if not exists live_sessions_venue_status_idx on public.live_sessions (venue_id, status);
create index if not exists live_sessions_table_opened_idx on public.live_sessions (table_id, opened_at desc);

create table if not exists public.live_orders (
  id uuid primary key default gen_random_uuid(),
  order_number integer generated by default as identity (start with 1001),
  user_id uuid not null references auth.users(id) on delete cascade,
  venue_id uuid not null references public.live_venues(id) on delete cascade,
  table_id uuid not null references public.live_tables(id) on delete cascade,
  session_id uuid not null references public.live_sessions(id) on delete cascade,
  round_number integer not null default 1 check (round_number >= 1),
  guest_name text not null default '' check (length(guest_name) <= 80),
  customer_notes text not null default '' check (length(customer_notes) <= 500),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'preparing', 'ready', 'served', 'declined')),
  decline_reason text not null default '' check (length(decline_reason) <= 300),
  subtotal numeric(14, 2) not null default 0 check (subtotal >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists live_orders_user_status_created_idx on public.live_orders (user_id, status, created_at desc);
create index if not exists live_orders_venue_created_idx on public.live_orders (venue_id, created_at desc);
create index if not exists live_orders_table_idx on public.live_orders (table_id);
create index if not exists live_orders_session_round_idx on public.live_orders (session_id, round_number);

create table if not exists public.live_order_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid not null references public.live_orders(id) on delete cascade,
  dish_id uuid references public.kitchen_items(id) on delete set null,
  dish_name text not null check (length(trim(dish_name)) between 1 and 300),
  unit_price numeric(14, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity between 1 and 99),
  line_total numeric(14, 2) not null check (line_total >= 0),
  notes text not null default '' check (length(notes) <= 300)
);

create index if not exists live_order_items_order_idx on public.live_order_items (order_id);
create index if not exists live_order_items_user_idx on public.live_order_items (user_id);
create index if not exists live_order_items_dish_idx on public.live_order_items (dish_id);

create table if not exists public.live_kit_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  venue_id uuid not null references public.live_venues(id) on delete cascade,
  contact_name text not null check (length(trim(contact_name)) between 1 and 120),
  contact_email text not null check (length(trim(contact_email)) between 3 and 200),
  contact_phone text not null default '' check (length(contact_phone) <= 50),
  shipping_address text not null check (length(trim(shipping_address)) between 5 and 500),
  city text not null check (length(trim(city)) between 1 and 120),
  postal_code text not null check (length(trim(postal_code)) between 1 and 30),
  country text not null check (length(trim(country)) between 2 and 100),
  table_count integer not null check (table_count between 1 and 200),
  notes text not null default '' check (length(notes) <= 500),
  status text not null default 'requested' check (status in ('requested', 'preparing', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists live_kit_requests_user_created_idx on public.live_kit_requests (user_id, created_at desc);
create index if not exists live_kit_requests_venue_idx on public.live_kit_requests (venue_id);

-- Updated-at triggers
do $$
declare
  t text;
begin
  foreach t in array array[
    'live_venues',
    'live_tables',
    'live_menu_controls',
    'live_sessions',
    'live_orders',
    'live_kit_requests'
  ] loop
    execute format('drop trigger if exists touch_%I_updated_at on public.%I', t, t);
    execute format(
      'create trigger touch_%I_updated_at before update on public.%I for each row execute function public.live_touch_updated_at()',
      t, t
    );
  end loop;
end $$;

-- Row-Level Security & subscriber-only grants (guest endpoints use server-side scoped service client)
do $$
declare
  t text;
begin
  foreach t in array array[
    'live_venues',
    'live_tables',
    'live_menu_controls',
    'live_sessions',
    'live_orders',
    'live_order_items',
    'live_kit_requests'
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

-- Enable Supabase Realtime for live operational tables
do $$
declare
  t text;
begin
  foreach t in array array[
    'live_venues',
    'live_tables',
    'live_menu_controls',
    'live_sessions',
    'live_orders',
    'live_order_items'
  ] loop
    execute format('alter table public.%I replica identity full', t);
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
