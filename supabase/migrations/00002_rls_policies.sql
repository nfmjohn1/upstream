-- ============================================
-- UPSTREAM — Row Level Security Policies
-- All tables scoped to lodge_id
-- ============================================

-- Enable RLS on all tables
alter table lodges enable row level security;
alter table users enable row level security;
alter table rooms enable row level security;
alter table guides enable row level security;
alter table guide_availability enable row level security;
alter table waters enable row level security;
alter table trip_types enable row level security;
alter table packages enable row level security;
alter table guests enable row level security;
alter table bookings enable row level security;
alter table booking_guides enable row level security;
alter table guest_documents enable row level security;
alter table payments enable row level security;
alter table invoices enable row level security;
alter table equipment enable row level security;
alter table equipment_assignments enable row level security;
alter table seasonal_rates enable row level security;
alter table email_templates enable row level security;
alter table email_logs enable row level security;
alter table notifications enable row level security;

-- ============================================
-- HELPER: Get the current user's lodge_id
-- ============================================

create or replace function get_user_lodge_id()
returns uuid as $$
  select lodge_id from public.users where id = auth.uid();
$$ language sql security definer stable;

create or replace function get_user_role()
returns user_role as $$
  select role from public.users where id = auth.uid();
$$ language sql security definer stable;

-- ============================================
-- LODGES — users can only see their own lodge
-- ============================================

create policy "Users can view their own lodge"
  on lodges for select
  using (id = get_user_lodge_id());

create policy "Owners can update their lodge"
  on lodges for update
  using (id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- ============================================
-- USERS — lodge members can see each other
-- ============================================

create policy "Users can view lodge members"
  on users for select
  using (lodge_id = get_user_lodge_id());

create policy "Users can update their own profile"
  on users for update
  using (id = auth.uid());

create policy "Owners can manage users"
  on users for all
  using (lodge_id = get_user_lodge_id() and get_user_role() = 'owner');

-- ============================================
-- LODGE-SCOPED TABLE POLICIES
-- Pattern: select for all lodge members, write for managers+
-- ============================================

-- Rooms
create policy "Lodge members can view rooms"
  on rooms for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage rooms"
  on rooms for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager', 'front_desk'));

-- Guides
create policy "Lodge members can view guides"
  on guides for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage guides"
  on guides for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- Guide Availability
create policy "Lodge members can view guide availability"
  on guide_availability for select
  using (guide_id in (select id from guides where lodge_id = get_user_lodge_id()));

create policy "Guides can manage their own availability"
  on guide_availability for all
  using (guide_id in (select id from guides where user_id = auth.uid()));

create policy "Managers+ can manage all guide availability"
  on guide_availability for all
  using (guide_id in (select id from guides where lodge_id = get_user_lodge_id())
    and get_user_role() in ('owner', 'manager'));

-- Waters
create policy "Lodge members can view waters"
  on waters for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage waters"
  on waters for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- Trip Types
create policy "Lodge members can view trip types"
  on trip_types for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage trip types"
  on trip_types for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- Packages
create policy "Lodge members can view packages"
  on packages for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage packages"
  on packages for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- Guests
create policy "Lodge members can view guests"
  on guests for select using (lodge_id = get_user_lodge_id());

create policy "Staff can manage guests"
  on guests for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager', 'front_desk'));

-- Bookings
create policy "Lodge members can view bookings"
  on bookings for select using (lodge_id = get_user_lodge_id());

create policy "Staff can manage bookings"
  on bookings for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager', 'front_desk'));

-- Booking Guides
create policy "Lodge members can view booking guides"
  on booking_guides for select
  using (booking_id in (select id from bookings where lodge_id = get_user_lodge_id()));

create policy "Managers+ can manage booking guides"
  on booking_guides for all
  using (booking_id in (select id from bookings where lodge_id = get_user_lodge_id())
    and get_user_role() in ('owner', 'manager'));

-- Guest Documents
create policy "Lodge members can view guest documents"
  on guest_documents for select using (lodge_id = get_user_lodge_id());

create policy "Staff can manage guest documents"
  on guest_documents for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager', 'front_desk'));

-- Payments
create policy "Lodge members can view payments"
  on payments for select
  using (booking_id in (select id from bookings where lodge_id = get_user_lodge_id()));

create policy "Managers+ can manage payments"
  on payments for all
  using (booking_id in (select id from bookings where lodge_id = get_user_lodge_id())
    and get_user_role() in ('owner', 'manager'));

-- Invoices
create policy "Lodge members can view invoices"
  on invoices for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage invoices"
  on invoices for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- Equipment
create policy "Lodge members can view equipment"
  on equipment for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage equipment"
  on equipment for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- Equipment Assignments
create policy "Lodge members can view equipment assignments"
  on equipment_assignments for select
  using (equipment_id in (select id from equipment where lodge_id = get_user_lodge_id()));

create policy "Managers+ can manage equipment assignments"
  on equipment_assignments for all
  using (equipment_id in (select id from equipment where lodge_id = get_user_lodge_id())
    and get_user_role() in ('owner', 'manager'));

-- Seasonal Rates
create policy "Lodge members can view seasonal rates"
  on seasonal_rates for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage seasonal rates"
  on seasonal_rates for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- Email Templates
create policy "Lodge members can view email templates"
  on email_templates for select using (lodge_id = get_user_lodge_id());

create policy "Managers+ can manage email templates"
  on email_templates for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- Email Logs
create policy "Lodge members can view email logs"
  on email_logs for select using (lodge_id = get_user_lodge_id());

-- Notifications
create policy "Users can view their own notifications"
  on notifications for select using (user_id = auth.uid());

create policy "Users can update their own notifications"
  on notifications for update using (user_id = auth.uid());
