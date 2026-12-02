-- Applied after workspace_history_integrity.sql as add_inventory_opening_stock.
alter table public.inventory_items
  add column if not exists opening_stock numeric(14, 4) not null default 0 check (opening_stock >= 0),
  add column if not exists opening_stock_date date check (opening_stock_date is null or opening_stock_date between '2025-01-01' and '2027-12-31');

comment on column public.inventory_items.opening_stock is 'Physical opening stock quantity in base unit at the start of the tracking month.';
comment on column public.inventory_items.opening_stock_date is 'First day of the month when opening_stock was established.';
