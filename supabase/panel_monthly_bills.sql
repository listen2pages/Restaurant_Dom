-- Applied after monthly_panel_analysis.sql as add_panel_months_bills.
alter table public.panel_months
  add column if not exists bills jsonb not null default '{}'::jsonb
  check (jsonb_typeof(bills) = 'object');

comment on column public.panel_months.bills is 'Manual monthly utility and other bill inputs (electricity, water_sewer, gas, trash_recycling, other).';
