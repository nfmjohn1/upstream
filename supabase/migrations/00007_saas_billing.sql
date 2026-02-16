-- 00007_saas_billing.sql
-- SaaS billing: Stripe subscription tracking on lodges

-- Subscription status enum
create type subscription_status as enum (
  'active', 'past_due', 'canceled', 'trialing',
  'incomplete', 'incomplete_expired', 'unpaid', 'paused'
);

-- Add Stripe subscription columns to lodges
alter table lodges
  add column stripe_customer_id text,
  add column stripe_subscription_id text,
  add column subscription_status subscription_status not null default 'active',
  add column subscription_period_end timestamptz;

-- Index for webhook lookups by stripe_customer_id
create index idx_lodges_stripe_customer on lodges(stripe_customer_id);
