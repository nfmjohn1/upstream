-- 00006_dynamic_pricing.sql
-- Day-of-week pricing, discount rules, and pricing snapshot on bookings

-- ---------------------------------------------------------------------------
-- Day-of-Week Rates
-- ---------------------------------------------------------------------------

create table day_of_week_rates (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6),
  multiplier numeric(4,2) not null default 1.00,
  applies_to seasonal_rate_target not null default 'room',
  unique(lodge_id, day_of_week, applies_to)
);

create index idx_dow_rates_lodge on day_of_week_rates(lodge_id);

alter table day_of_week_rates enable row level security;

create policy "Lodge members can view day_of_week_rates"
  on day_of_week_rates for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage day_of_week_rates"
  on day_of_week_rates for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- ---------------------------------------------------------------------------
-- Pricing Rules (early bird, returning guest discounts)
-- ---------------------------------------------------------------------------

create table pricing_rules (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  name text not null,
  type text not null check (type in ('early_bird', 'returning_guest')),
  discount_percent numeric(5,2) not null default 0,
  min_days_advance int,
  min_past_trips int,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_pricing_rules_lodge on pricing_rules(lodge_id);

alter table pricing_rules enable row level security;

create policy "Lodge members can view pricing_rules"
  on pricing_rules for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage pricing_rules"
  on pricing_rules for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- ---------------------------------------------------------------------------
-- Pricing snapshot on bookings
-- ---------------------------------------------------------------------------

alter table bookings add column pricing_snapshot jsonb;
