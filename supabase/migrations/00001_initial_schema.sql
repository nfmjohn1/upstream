-- ============================================
-- UPSTREAM — Initial Database Schema
-- ============================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================
-- ENUMS
-- ============================================

create type user_role as enum ('owner', 'manager', 'guide', 'front_desk', 'kitchen');
create type booking_status as enum ('inquiry', 'confirmed', 'checked_in', 'checked_out', 'completed', 'cancelled');
create type room_status as enum ('available', 'occupied', 'maintenance', 'cleaning');
create type room_type as enum ('single', 'double', 'cabin', 'suite');
create type guide_availability_status as enum ('available', 'off', 'vacation', 'sick');
create type payment_type as enum ('deposit', 'balance', 'refund', 'retail');
create type payment_status as enum ('pending', 'completed', 'failed', 'refunded');
create type equipment_type as enum ('boat', 'rod', 'waders', 'reel', 'other');
create type equipment_status as enum ('available', 'in_use', 'maintenance');
create type document_type as enum ('waiver', 'license', 'passport', 'other');
create type subscription_tier as enum ('starter', 'professional', 'enterprise');
create type pay_type as enum ('flat', 'percentage');
create type seasonal_rate_target as enum ('room', 'package', 'trip');

-- ============================================
-- LODGES
-- ============================================

create table lodges (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  location text not null default '',
  description text,
  phone text,
  email text,
  website text,
  logo_url text,
  accent_color text default '#c4a265',
  stripe_account_id text,
  subscription_tier subscription_tier not null default 'starter',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================
-- USERS (extends Supabase auth.users)
-- ============================================

create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  role user_role not null default 'owner',
  lodge_id uuid not null references lodges(id) on delete cascade,
  avatar_url text,
  created_at timestamptz not null default now()
);

create index idx_users_lodge on users(lodge_id);

-- ============================================
-- ROOMS / CABINS
-- ============================================

create table rooms (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  name text not null,
  type room_type not null default 'double',
  capacity int not null default 2,
  rate numeric(10,2) not null default 0,
  amenities text[] not null default '{}',
  description text,
  photo_url text,
  status room_status not null default 'available',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index idx_rooms_lodge on rooms(lodge_id);

-- ============================================
-- GUIDES
-- ============================================

create table guides (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  name text not null,
  bio text,
  photo_url text,
  specialties text[] not null default '{}',
  pay_rate numeric(10,2),
  pay_type pay_type,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_guides_lodge on guides(lodge_id);

-- ============================================
-- GUIDE AVAILABILITY
-- ============================================

create table guide_availability (
  id uuid primary key default uuid_generate_v4(),
  guide_id uuid not null references guides(id) on delete cascade,
  date date not null,
  status guide_availability_status not null default 'available',
  unique(guide_id, date)
);

create index idx_guide_availability_guide on guide_availability(guide_id);
create index idx_guide_availability_date on guide_availability(date);

-- ============================================
-- WATERS / DESTINATIONS
-- ============================================

create table waters (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  name text not null,
  max_anglers int not null default 10,
  max_boats int not null default 5,
  description text,
  species text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index idx_waters_lodge on waters(lodge_id);

-- ============================================
-- TRIP TYPES
-- ============================================

create table trip_types (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  name text not null,
  duration text not null default 'full_day',
  description text,
  base_rate numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

create index idx_trip_types_lodge on trip_types(lodge_id);

-- ============================================
-- PACKAGES
-- ============================================

create table packages (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  name text not null,
  description text,
  includes_rooms boolean not null default true,
  includes_meals boolean not null default true,
  includes_guides boolean not null default true,
  base_rate numeric(10,2) not null default 0,
  nights int not null default 1,
  created_at timestamptz not null default now()
);

create index idx_packages_lodge on packages(lodge_id);

-- ============================================
-- GUESTS
-- ============================================

create table guests (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  address text,
  skill_level text check (skill_level in ('beginner', 'intermediate', 'advanced', 'expert')),
  dietary text,
  allergies text,
  gear_needs text,
  emergency_contact text,
  emergency_phone text,
  notes text,
  tags text[] not null default '{}',
  lifetime_value numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

create index idx_guests_lodge on guests(lodge_id);
create index idx_guests_email on guests(email);

-- ============================================
-- BOOKINGS
-- ============================================

create table bookings (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  guest_id uuid not null references guests(id) on delete cascade,
  status booking_status not null default 'inquiry',
  check_in date not null,
  check_out date not null,
  room_id uuid references rooms(id) on delete set null,
  package_id uuid references packages(id) on delete set null,
  party_size int not null default 1,
  total_amount numeric(10,2) not null default 0,
  deposit_amount numeric(10,2) not null default 0,
  balance_due numeric(10,2) not null default 0,
  notes text,
  source text,
  portal_token text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_bookings_lodge on bookings(lodge_id);
create index idx_bookings_guest on bookings(guest_id);
create index idx_bookings_room on bookings(room_id);
create index idx_bookings_dates on bookings(check_in, check_out);
create index idx_bookings_status on bookings(status);

-- ============================================
-- EQUIPMENT (must come before booking_guides)
-- ============================================

create table equipment (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  type equipment_type not null,
  name text not null,
  status equipment_status not null default 'available',
  max_per_day int not null default 1,
  created_at timestamptz not null default now()
);

create index idx_equipment_lodge on equipment(lodge_id);

-- ============================================
-- BOOKING GUIDES (join table)
-- ============================================

create table booking_guides (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings(id) on delete cascade,
  guide_id uuid not null references guides(id) on delete cascade,
  date date not null,
  water_id uuid references waters(id) on delete set null,
  boat_id uuid references equipment(id) on delete set null,
  trip_type_id uuid references trip_types(id) on delete set null
);

create index idx_booking_guides_booking on booking_guides(booking_id);
create index idx_booking_guides_guide on booking_guides(guide_id);
create index idx_booking_guides_date on booking_guides(date);

-- ============================================
-- GUEST DOCUMENTS
-- ============================================

create table guest_documents (
  id uuid primary key default uuid_generate_v4(),
  guest_id uuid not null references guests(id) on delete cascade,
  lodge_id uuid not null references lodges(id) on delete cascade,
  type document_type not null,
  name text not null,
  file_url text not null,
  uploaded_at timestamptz not null default now()
);

create index idx_guest_documents_guest on guest_documents(guest_id);

-- ============================================
-- PAYMENTS
-- ============================================

create table payments (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings(id) on delete cascade,
  amount numeric(10,2) not null,
  type payment_type not null,
  stripe_payment_id text,
  status payment_status not null default 'pending',
  created_at timestamptz not null default now()
);

create index idx_payments_booking on payments(booking_id);

-- ============================================
-- INVOICES
-- ============================================

create table invoices (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings(id) on delete cascade,
  lodge_id uuid not null references lodges(id) on delete cascade,
  number text not null,
  amount numeric(10,2) not null,
  pdf_url text,
  sent_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index idx_invoices_booking on invoices(booking_id);

-- ============================================
-- EQUIPMENT ASSIGNMENTS
-- ============================================

create table equipment_assignments (
  id uuid primary key default uuid_generate_v4(),
  equipment_id uuid not null references equipment(id) on delete cascade,
  booking_id uuid references bookings(id) on delete set null,
  guide_id uuid references guides(id) on delete set null,
  date date not null,
  notes text
);

create index idx_equipment_assignments_date on equipment_assignments(date);

-- ============================================
-- SEASONAL RATES
-- ============================================

create table seasonal_rates (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  name text not null,
  start_date date not null,
  end_date date not null,
  multiplier numeric(4,2) not null default 1.00,
  applies_to seasonal_rate_target not null default 'room',
  created_at timestamptz not null default now()
);

create index idx_seasonal_rates_lodge on seasonal_rates(lodge_id);

-- ============================================
-- EMAIL TEMPLATES
-- ============================================

create table email_templates (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  name text not null,
  subject text not null,
  body_html text not null,
  trigger_event text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_email_templates_lodge on email_templates(lodge_id);

-- ============================================
-- EMAIL LOGS
-- ============================================

create table email_logs (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  guest_id uuid references guests(id) on delete set null,
  booking_id uuid references bookings(id) on delete set null,
  template_id uuid references email_templates(id) on delete set null,
  to_email text not null,
  subject text not null,
  sent_at timestamptz not null default now(),
  status text not null default 'sent'
);

create index idx_email_logs_lodge on email_logs(lodge_id);

-- ============================================
-- NOTIFICATIONS
-- ============================================

create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  lodge_id uuid not null references lodges(id) on delete cascade,
  type text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_notifications_user on notifications(user_id);
create index idx_notifications_lodge on notifications(lodge_id);

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================

create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger lodges_updated_at
  before update on lodges
  for each row execute function update_updated_at();

create trigger bookings_updated_at
  before update on bookings
  for each row execute function update_updated_at();

-- ============================================
-- HANDLE NEW USER (auto-create lodge + user profile)
-- ============================================

create or replace function handle_new_user()
returns trigger as $$
declare
  lodge_name text;
  new_lodge_id uuid;
  user_name text;
  lodge_slug text;
begin
  user_name := coalesce(new.raw_user_meta_data->>'name', new.email);
  lodge_name := coalesce(new.raw_user_meta_data->>'lodge_name', 'My Lodge');
  lodge_slug := lower(regexp_replace(lodge_name, '[^a-zA-Z0-9]+', '-', 'g'));

  -- Ensure slug uniqueness by appending random chars
  lodge_slug := lodge_slug || '-' || substr(md5(random()::text), 1, 6);

  -- Create the lodge
  insert into public.lodges (name, slug)
  values (lodge_name, lodge_slug)
  returning id into new_lodge_id;

  -- Create the user profile
  insert into public.users (id, email, name, role, lodge_id)
  values (new.id, new.email, user_name, 'owner', new_lodge_id);

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
