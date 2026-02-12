-- ============================================
-- UPSTREAM — Seed Data: Madison River Lodge
-- ============================================
-- NOTE: This seed data is for development/demo purposes.
-- Run AFTER the auth user has been created (the handle_new_user trigger
-- will create the lodge and user profile). This script populates the
-- lodge with rooms, guides, waters, guests, bookings, etc.
--
-- Usage: Replace the lodge_id and user_id with actual values after signup.
-- Or run this in a Supabase SQL editor after creating a test account.
-- ============================================

-- We'll use a known lodge_id for convenience. In production, this would
-- come from the signup flow.
do $$
declare
  v_lodge_id uuid;
  v_user_id uuid;
  -- Room IDs
  r_wulff uuid; r_madison uuid; r_firehole uuid; r_yellowstone uuid;
  r_gallatin uuid; r_bighorn uuid; r_beaverhead uuid; r_boulder uuid;
  -- Guide IDs
  g_jake uuid; g_sarah uuid; g_mike uuid; g_emma uuid; g_tom uuid; g_lisa uuid;
  -- Water IDs
  w_madison uuid; w_yellowstone uuid; w_bighorn uuid; w_spring_creek uuid;
  -- Trip Type IDs
  tt_half uuid; tt_full uuid; tt_multi uuid;
  -- Package IDs
  pk_angler uuid; pk_premium uuid; pk_weekend uuid; pk_corporate uuid;
  -- Guest IDs
  guest_ids uuid[];
  g_id uuid;
  -- Booking IDs
  b_id uuid;
begin

-- ============================================
-- LODGE (update existing or insert)
-- ============================================

-- Get the first lodge (created by signup trigger)
select id into v_lodge_id from lodges limit 1;

-- If no lodge exists, create one for seeding
if v_lodge_id is null then
  insert into lodges (name, slug, location, description, phone, email, website)
  values (
    'Madison River Lodge',
    'madison-river-lodge',
    'Ennis, Montana',
    'A premier fly fishing destination nestled along the banks of the legendary Madison River. Offering world-class guided trips, comfortable accommodations, and the finest in Montana hospitality since 1987.',
    '(406) 682-4223',
    'info@madisonriverlodge.com',
    'https://madisonriverlodge.com'
  )
  returning id into v_lodge_id;
end if;

-- Update lodge details
update lodges set
  name = 'Madison River Lodge',
  location = 'Ennis, Montana',
  description = 'A premier fly fishing destination nestled along the banks of the legendary Madison River. Offering world-class guided trips, comfortable accommodations, and the finest in Montana hospitality since 1987.',
  phone = '(406) 682-4223',
  email = 'info@madisonriverlodge.com',
  website = 'https://madisonriverlodge.com'
where id = v_lodge_id;

-- ============================================
-- ROOMS (8 rooms/cabins)
-- ============================================

insert into rooms (id, lodge_id, name, type, capacity, rate, amenities, description, status, sort_order) values
  (uuid_generate_v4(), v_lodge_id, 'The Wulff Suite',     'suite',  2, 425, '{"King bed","River view","Fireplace","Private deck","En-suite bath"}',    'Our flagship suite with panoramic Madison River views and a stone fireplace.', 'available', 1),
  (uuid_generate_v4(), v_lodge_id, 'Madison Room',        'double', 2, 325, '{"Queen bed","River view","Writing desk","En-suite bath"}',                'Elegant room overlooking the river with vintage fishing memorabilia.',          'available', 2),
  (uuid_generate_v4(), v_lodge_id, 'Firehole Room',       'double', 2, 325, '{"Queen bed","Mountain view","Reading nook","En-suite bath"}',             'Warm and inviting with mountain views and a cozy reading corner.',             'available', 3),
  (uuid_generate_v4(), v_lodge_id, 'Yellowstone Room',    'double', 2, 300, '{"Queen bed","Garden view","En-suite bath"}',                              'Classic comfort with views of our wildflower garden.',                         'available', 4),
  (uuid_generate_v4(), v_lodge_id, 'Gallatin Cabin',      'cabin',  4, 550, '{"King bed","Bunk room","Full kitchen","Covered porch","Fireplace"}',      'Standalone cabin perfect for families or small groups.',                       'available', 5),
  (uuid_generate_v4(), v_lodge_id, 'Big Horn Cabin',      'cabin',  4, 550, '{"King bed","Bunk room","Full kitchen","BBQ grill","Hot tub"}',            'Spacious cabin with private hot tub under the Montana sky.',                   'available', 6),
  (uuid_generate_v4(), v_lodge_id, 'Beaverhead Bunkhouse','single', 1, 200, '{"Twin bed","Shared bath","Gear storage"}',                                'Simple, comfortable quarters for the solo angler.',                           'available', 7),
  (uuid_generate_v4(), v_lodge_id, 'Boulder Bunkhouse',   'single', 1, 200, '{"Twin bed","Shared bath","Gear storage"}',                                'No-frills comfort — you''re here for the fishing.',                           'available', 8)
returning id into r_wulff;

-- Get all room IDs
select id into r_wulff       from rooms where lodge_id = v_lodge_id and name = 'The Wulff Suite';
select id into r_madison     from rooms where lodge_id = v_lodge_id and name = 'Madison Room';
select id into r_firehole    from rooms where lodge_id = v_lodge_id and name = 'Firehole Room';
select id into r_yellowstone from rooms where lodge_id = v_lodge_id and name = 'Yellowstone Room';
select id into r_gallatin    from rooms where lodge_id = v_lodge_id and name = 'Gallatin Cabin';
select id into r_bighorn     from rooms where lodge_id = v_lodge_id and name = 'Big Horn Cabin';
select id into r_beaverhead  from rooms where lodge_id = v_lodge_id and name = 'Beaverhead Bunkhouse';
select id into r_boulder     from rooms where lodge_id = v_lodge_id and name = 'Boulder Bunkhouse';

-- ============================================
-- GUIDES (6 guides)
-- ============================================

insert into guides (id, lodge_id, name, bio, specialties, pay_rate, pay_type, active) values
  (uuid_generate_v4(), v_lodge_id, 'Jake Morrison',  'Third-generation Montana guide. 25 years on the Madison. Specializes in technical dry fly fishing and nymphing.', '{"Dry fly","Nymphing","Brown trout","Technical water"}', 450, 'flat', true),
  (uuid_generate_v4(), v_lodge_id, 'Sarah Chen',     'Former competitive fly caster turned guide. Expert in streamer fishing and targeting trophy browns.',             '{"Streamers","Trophy browns","Float trips","Casting instruction"}', 450, 'flat', true),
  (uuid_generate_v4(), v_lodge_id, 'Mike Redfeather', 'Born and raised in Ennis. Knows every riffle, run, and pool on the Madison. Patient instructor for beginners.', '{"Beginners","Wade trips","Dry fly","Local knowledge"}', 400, 'flat', true),
  (uuid_generate_v4(), v_lodge_id, 'Emma Whitfield',  '15 years guiding experience. Former wildlife biologist. Specializes in spring creek and technical fishing.',     '{"Spring creeks","Sight fishing","Emergers","Conservation"}', 475, 'flat', true),
  (uuid_generate_v4(), v_lodge_id, 'Tom Blackwell',   'Retired professional angler. Specializes in multi-day wilderness trips and backcountry fishing.',                '{"Multi-day trips","Backcountry","Cutthroat","Pack trips"}', 500, 'flat', true),
  (uuid_generate_v4(), v_lodge_id, 'Lisa Harding',    'Enthusiastic young guide with a gift for teaching. Particularly great with families and first-timers.',          '{"Families","First-timers","Euro nymphing","Youth programs"}', 375, 'flat', true);

select id into g_jake   from guides where lodge_id = v_lodge_id and name = 'Jake Morrison';
select id into g_sarah  from guides where lodge_id = v_lodge_id and name = 'Sarah Chen';
select id into g_mike   from guides where lodge_id = v_lodge_id and name = 'Mike Redfeather';
select id into g_emma   from guides where lodge_id = v_lodge_id and name = 'Emma Whitfield';
select id into g_tom    from guides where lodge_id = v_lodge_id and name = 'Tom Blackwell';
select id into g_lisa   from guides where lodge_id = v_lodge_id and name = 'Lisa Harding';

-- ============================================
-- WATERS (4 destinations)
-- ============================================

insert into waters (id, lodge_id, name, max_anglers, max_boats, description, species) values
  (uuid_generate_v4(), v_lodge_id, 'Madison River — Upper',    12, 6, 'From Quake Lake to Ennis Lake. 50 miles of world-class trout water. Known for prolific hatches and aggressive fish.', '{"Brown trout","Rainbow trout","Mountain whitefish"}'),
  (uuid_generate_v4(), v_lodge_id, 'Yellowstone River',        8,  4, 'The longest undammed river in the lower 48. Big water, big fish, incredible scenery.',                              '{"Cutthroat trout","Brown trout","Rainbow trout"}'),
  (uuid_generate_v4(), v_lodge_id, 'Big Horn River',           10, 5, '13 miles of blue-ribbon tailwater below Yellowtail Dam. Incredible nymphing water.',                                  '{"Brown trout","Rainbow trout"}'),
  (uuid_generate_v4(), v_lodge_id, 'O''Dell Spring Creek',     4,  0, 'Private spring creek access. Crystal-clear water, selective fish, technical dry fly fishing.',                        '{"Brown trout","Rainbow trout","Brook trout"}');

select id into w_madison     from waters where lodge_id = v_lodge_id and name = 'Madison River — Upper';
select id into w_yellowstone  from waters where lodge_id = v_lodge_id and name = 'Yellowstone River';
select id into w_bighorn      from waters where lodge_id = v_lodge_id and name = 'Big Horn River';
select id into w_spring_creek from waters where lodge_id = v_lodge_id and name = 'O''Dell Spring Creek';

-- ============================================
-- TRIP TYPES (3 types)
-- ============================================

insert into trip_types (id, lodge_id, name, duration, description, base_rate) values
  (uuid_generate_v4(), v_lodge_id, 'Half-Day Wade Trip',    'half_day',  'Morning or afternoon wade fishing on the Madison or spring creeks. 4-5 hours with guide, including lunch.', 350),
  (uuid_generate_v4(), v_lodge_id, 'Full-Day Float Trip',   'full_day',  'Full day floating the Madison, Yellowstone, or Big Horn. Includes guide, drift boat, lunch, and beverages.', 650),
  (uuid_generate_v4(), v_lodge_id, 'Multi-Day Wilderness',  'multi_day', '2-3 day backcountry pack trip into the Yellowstone wilderness. All-inclusive.', 1800);

select id into tt_half  from trip_types where lodge_id = v_lodge_id and name = 'Half-Day Wade Trip';
select id into tt_full  from trip_types where lodge_id = v_lodge_id and name = 'Full-Day Float Trip';
select id into tt_multi from trip_types where lodge_id = v_lodge_id and name = 'Multi-Day Wilderness';

-- ============================================
-- PACKAGES (4 packages)
-- ============================================

insert into packages (id, lodge_id, name, description, includes_rooms, includes_meals, includes_guides, base_rate, nights) values
  (uuid_generate_v4(), v_lodge_id, 'The Angler''s Week',      '7 nights, 5 days guided fishing, all meals, lodging. Our signature experience.', true, true, true, 5500, 7),
  (uuid_generate_v4(), v_lodge_id, 'Premium 5-Day',           '5 nights, 4 days guided, all meals, premium room. Wine pairings at dinner.',    true, true, true, 4800, 5),
  (uuid_generate_v4(), v_lodge_id, 'Weekend Getaway',         '3 nights, 2 days guided, all meals. Perfect for a quick escape.',                true, true, true, 2400, 3),
  (uuid_generate_v4(), v_lodge_id, 'Corporate Retreat (8ppl)', '3 nights, 2 days guided for 8 guests. Includes meeting room and team dinner.', true, true, true, 12000, 3);

select id into pk_angler    from packages where lodge_id = v_lodge_id and name = 'The Angler''s Week';
select id into pk_premium   from packages where lodge_id = v_lodge_id and name = 'Premium 5-Day';
select id into pk_weekend   from packages where lodge_id = v_lodge_id and name = 'Weekend Getaway';
select id into pk_corporate from packages where lodge_id = v_lodge_id and name = 'Corporate Retreat (8ppl)';

-- ============================================
-- EQUIPMENT (boats)
-- ============================================

insert into equipment (lodge_id, type, name, status, max_per_day) values
  (v_lodge_id, 'boat', 'Hyde 16.8 Low Profile #1',  'available', 1),
  (v_lodge_id, 'boat', 'Hyde 16.8 Low Profile #2',  'available', 1),
  (v_lodge_id, 'boat', 'Clackacraft Eddy',           'available', 1),
  (v_lodge_id, 'boat', 'NRS Otter 140',              'available', 1),
  (v_lodge_id, 'rod',  'Sage X 9'' 5wt (Loaner)',   'available', 3),
  (v_lodge_id, 'rod',  'Sage X 9'' 6wt (Loaner)',   'available', 3),
  (v_lodge_id, 'waders', 'Simms G3 (Loaner, M)',    'available', 4),
  (v_lodge_id, 'waders', 'Simms G3 (Loaner, L)',    'available', 4);

-- ============================================
-- GUESTS (20+ guests)
-- ============================================

insert into guests (lodge_id, name, email, phone, address, skill_level, dietary, allergies, gear_needs, emergency_contact, emergency_phone, notes, tags, lifetime_value) values
  (v_lodge_id, 'Robert Whitfield III', 'rwhitfield@whitfieldcapital.com', '(212) 555-0101', '450 Park Ave, New York, NY 10022', 'advanced', null, null, 'Brings own gear', 'Margaret Whitfield', '(212) 555-0102', 'VIP client. Prefers Jake as guide. Visits twice annually. Scotch drinker — keep Macallan 18 stocked.', '{"VIP","returning","referral-premium"}', 22000),
  (v_lodge_id, 'David & Karen Chen',   'david.chen@gmail.com', '(415) 555-0201', '2847 Pacific Heights Blvd, San Francisco, CA 94115', 'intermediate', 'Pescatarian', null, 'Need waders (M, L)', 'Amy Chen', '(415) 555-0202', 'Couple who fish together. Karen is the better angler. Anniversary trip in August.', '{"returning","couples"}', 14500),
  (v_lodge_id, 'James McAllister',     'jmcallister@techventures.io', '(512) 555-0301', '1200 Congress Ave, Austin, TX 78701', 'expert', null, null, 'Brings own gear', 'Susan McAllister', '(512) 555-0302', 'Serious angler. Competitive fly fisher. Requests the most challenging water.', '{"VIP","returning","expert"}', 18000),
  (v_lodge_id, 'Patricia Morgan',      'patricia.morgan@outlook.com', '(303) 555-0401', '890 Cherry Creek Dr, Denver, CO 80206', 'beginner', 'Vegetarian', 'Tree nuts', 'Full rental package', 'Tom Morgan', '(303) 555-0402', 'Learning to fly fish. Very enthusiastic. Pair with patient guide (Lisa or Mike).', '{"new","beginner-friendly"}', 2400),
  (v_lodge_id, 'The Wilson Family',    'mark.wilson@wilsonlaw.com', '(406) 555-0501', '312 Main St, Bozeman, MT 59715', 'intermediate', null, null, 'Kids need youth gear', 'Janet Wilson', '(406) 555-0502', 'Family of 4, two kids (ages 12, 14). Kids are eager. Lisa is great with them.', '{"family","returning","local"}', 9600),
  (v_lodge_id, 'Dr. Richard Nakamura', 'rnakamura@mayo.edu', '(507) 555-0601', '200 First St SW, Rochester, MN 55905', 'advanced', null, 'Shellfish', 'Brings own gear', 'Yuki Nakamura', '(507) 555-0602', 'Annual solo trip. Quiet, appreciative. Excellent tipper. Prefers The Wulff Suite.', '{"VIP","returning","annual"}', 16500),
  (v_lodge_id, 'Steve & Maria Rodriguez', 'steve.rod@gmail.com', '(505) 555-0701', '4501 Rio Grande Blvd, Albuquerque, NM 87107', 'intermediate', null, 'Dairy', 'Need rods and waders', 'Carlos Rodriguez', '(505) 555-0702', 'Fun couple. Steve is more experienced, Maria getting into it. Love float trips.', '{"returning","couples"}', 7200),
  (v_lodge_id, 'William Thatcher',     'wthatcher@thatcherholdings.com', '(212) 555-0801', '780 Fifth Ave, New York, NY 10019', 'intermediate', null, null, 'Brings own gear', 'Rebecca Thatcher', '(212) 555-0802', 'Corporate retreat organizer. Has brought 3 groups of 8. Major revenue source.', '{"VIP","corporate","referral-source"}', 36000),
  (v_lodge_id, 'Emily Sato',           'emily.sato@stanfordalumni.org', '(650) 555-0901', '3200 Sand Hill Rd, Menlo Park, CA 94025', 'beginner', 'Vegan', null, 'Full rental package', 'Ken Sato', '(650) 555-0902', 'Gift trip from husband. Excited but nervous. Needs patient, encouraging guide.', '{"new","gift-trip"}', 2400),
  (v_lodge_id, 'Frank & Dotty Harrison', 'frankh@harrisonranch.com', '(406) 555-1001', '7890 Bridger Canyon Rd, Bozeman, MT 59718', 'expert', null, null, 'Brings own gear', 'Frank Harrison Jr.', '(406) 555-1002', 'Retired rancher and wife. Lifelong anglers. Frank is 78, still wading strong. Prefer half-day trips now.', '{"VIP","returning","legacy"}', 28000),
  (v_lodge_id, 'Alex Patel',           'alex.patel@gmail.com', '(312) 555-1101', '180 N Wacker Dr, Chicago, IL 60606', 'intermediate', 'Gluten-free', null, 'Need waders (L)', 'Priya Patel', '(312) 555-1102', 'Enthusiastic intermediate. Learning euro nymphing. Very talkative on the water.', '{"returning"}', 4800),
  (v_lodge_id, 'Jennifer & Paul Brooks', 'jbrooks@brooksdesign.com', '(503) 555-1201', '2300 NW Thurman St, Portland, OR 97210', 'advanced', null, null, 'Bring own gear, need boat for 2nd day', 'Paul Brooks', '(503) 555-1202', 'Both accomplished anglers from the PNW steelhead scene. Want challenging technical water.', '{"returning","advanced-anglers"}', 11000),
  (v_lodge_id, 'Michael O''Brien',     'mobrien@fidelity.com', '(617) 555-1301', '82 Devonshire St, Boston, MA 02109', 'intermediate', null, null, 'Need rod (5wt) and waders', 'Catherine O''Brien', '(617) 555-1302', 'Annual boys trip organizer. Usually brings 3-4 friends. Fun group, enjoy the bar.', '{"returning","group-organizer"}', 15000),
  (v_lodge_id, 'Susan Chang',          'susan.chang@ucla.edu', '(310) 555-1401', '1250 Sunset Blvd, Los Angeles, CA 90028', 'beginner', 'Pescatarian', null, 'Full rental package', null, null, 'Professor on sabbatical. Wants to learn fly fishing as a meditation practice. Thoughtful guest.', '{"new"}', 0),
  (v_lodge_id, 'The Anderson Group',   'tanderson@andersonaero.com', '(316) 555-1501', '1 Anderson Way, Wichita, KS 67202', 'intermediate', null, null, 'Mixed — some bring gear, some need rentals', 'Tom Anderson', '(316) 555-1502', 'Corporate group of 6. Annual team building trip. Tom Anderson is CEO. Good budget.', '{"corporate","returning"}', 24000),
  (v_lodge_id, 'Rachel Kim',           'rachel.kim@gmail.com', '(808) 555-1601', '2100 Kalakaua Ave, Honolulu, HI 96815', 'beginner', null, 'Latex', 'Full rental package', 'Daniel Kim', '(808) 555-1602', 'Honeymoon add-on. Husband booked a surprise guided trip for them.', '{"new","honeymoon"}', 0),
  (v_lodge_id, 'George Palmer',        'gpalmer@retirement.net', '(480) 555-1701', '8900 E Pinnacle Peak Rd, Scottsdale, AZ 85255', 'expert', null, null, 'Brings own gear — serious collector', 'Betty Palmer', '(480) 555-1702', 'Retired. Fishes 60+ days/year. Has fished everywhere. Wants Madison-specific expertise.', '{"VIP","returning","expert"}', 12000),
  (v_lodge_id, 'Maria Santos',         'maria.santos@outlook.com', '(214) 555-1801', '4200 Knox St, Dallas, TX 75205', 'intermediate', 'Vegetarian', null, 'Need waders (S)', 'Carlos Santos', '(214) 555-1802', 'Returning solo female angler. Independent and capable. Loves the spring creek.', '{"returning","solo"}', 7200),
  (v_lodge_id, 'Dr. Thomas Wright',    'twright@mayoclinic.org', '(480) 555-1901', '5881 E Mayo Blvd, Phoenix, AZ 85054', 'advanced', null, null, 'Brings own gear', 'Linda Wright', '(480) 555-1902', 'Colleague of Dr. Nakamura who recommended us. Dry fly purist.', '{"new","referral-nakamura"}', 0),
  (v_lodge_id, 'Chris & Dana Powell',  'cpowell@gmail.com', '(206) 555-2001', '1420 5th Ave, Seattle, WA 98101', 'intermediate', null, null, 'Need 2 sets of waders', 'Dana Powell', '(206) 555-2002', 'Seattle tech couple. Fly fishing is their new hobby. Enthusiastic learners.', '{"returning","couples","tech"}', 4800),
  (v_lodge_id, 'Henry Blackwood',      'henry@blackwoodoutfitters.com', '(307) 555-2101', '190 Center St, Jackson, WY 83001', 'expert', null, null, 'Brings own gear', 'Margaret Blackwood', '(307) 555-2102', 'Owns an outfitter shop in Jackson. Here to scout — might send clients our way.', '{"industry","potential-referral"}', 2400),
  (v_lodge_id, 'Amanda Foster',        'afoster@nytimes.com', '(212) 555-2201', '620 8th Ave, New York, NY 10018', 'beginner', null, null, 'Full rental package', 'James Foster', '(212) 555-2202', 'Travel writer for NYT. Might write a piece. Treat her well. Comped trip approved by owner.', '{"press","VIP","comped"}', 0);

-- ============================================
-- BOOKINGS (30+ bookings: past, present, future)
-- ============================================

-- Get some guest IDs for bookings
-- Past bookings (completed)
insert into bookings (lodge_id, guest_id, status, check_in, check_out, room_id, package_id, party_size, total_amount, deposit_amount, balance_due, notes, source) values
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Robert Whitfield III'), 'completed', '2025-06-15', '2025-06-22', r_wulff, pk_angler, 1, 5500, 2750, 0, 'Annual June trip. Requested Jake. Macallan stocked.', 'direct'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'David & Karen Chen'), 'completed', '2025-07-10', '2025-07-15', r_madison, pk_premium, 2, 4800, 2400, 0, 'Anniversary trip. Champagne at dinner on 7/12.', 'website'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'James McAllister'), 'completed', '2025-08-01', '2025-08-08', r_firehole, pk_angler, 1, 5500, 2750, 0, 'Wanted most technical water available.', 'direct'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'The Wilson Family'), 'completed', '2025-07-20', '2025-07-23', r_gallatin, pk_weekend, 4, 2400, 1200, 0, 'Kids had a blast with Lisa. Want to come back same time next year.', 'referral'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Frank & Dotty Harrison'), 'completed', '2025-06-01', '2025-06-04', r_wulff, pk_weekend, 2, 2400, 1200, 0, 'Half-day trips only. Frank''s knees acting up but spirits high.', 'returning'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Alex Patel'), 'completed', '2025-09-05', '2025-09-08', r_yellowstone, pk_weekend, 1, 2400, 1200, 0, 'Worked on euro nymphing technique with Sarah.', 'website'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Jennifer & Paul Brooks'), 'completed', '2025-08-15', '2025-08-20', r_firehole, pk_premium, 2, 4800, 2400, 0, 'Both expert level. Spring creek was the highlight.', 'direct'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Michael O''Brien'), 'completed', '2025-07-04', '2025-07-08', r_bighorn, null, 4, 6200, 3100, 0, 'Annual 4th of July trip. 4 guys, great time. Bar tab was impressive.', 'returning'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Dr. Richard Nakamura'), 'completed', '2025-09-15', '2025-09-22', r_wulff, pk_angler, 1, 5500, 2750, 0, 'Quiet, focused week. Caught a 24" brown on a size 20 BWO. Made his year.', 'returning'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'The Anderson Group'), 'completed', '2025-09-20', '2025-09-23', r_gallatin, pk_corporate, 6, 12000, 6000, 0, 'Corporate retreat. Meeting room set up. Team dinner on 9/21.', 'corporate'),

  -- Recent / current bookings
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'George Palmer'), 'checked_out', '2026-02-01', '2026-02-08', r_wulff, pk_angler, 1, 5500, 2750, 0, 'Winter fishing trip. Loved the quiet. Caught on midges.', 'returning'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Maria Santos'), 'checked_out', '2026-02-05', '2026-02-08', r_madison, pk_weekend, 1, 2400, 1200, 0, 'Spring creek focus. Great feedback.', 'returning'),

  -- Currently in-house
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Steve & Maria Rodriguez'), 'checked_in', '2026-02-10', '2026-02-15', r_firehole, pk_premium, 2, 4800, 2400, 2400, 'Balance due at checkout. Maria wants to try streamer fishing.', 'website'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Chris & Dana Powell'), 'checked_in', '2026-02-11', '2026-02-14', r_yellowstone, pk_weekend, 2, 2400, 1200, 1200, 'Arriving Wednesday. Want to fish Madison and spring creek.', 'website'),

  -- Upcoming confirmed bookings
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Robert Whitfield III'), 'confirmed', '2026-06-14', '2026-06-21', r_wulff, pk_angler, 1, 5750, 2875, 2875, 'Annual trip. Same deal as always. Jake reserved.', 'direct'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'David & Karen Chen'), 'confirmed', '2026-08-10', '2026-08-15', r_madison, pk_premium, 2, 4800, 2400, 2400, 'Anniversary trip again. Same room please.', 'returning'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'The Wilson Family'), 'confirmed', '2026-07-18', '2026-07-21', r_gallatin, pk_weekend, 4, 2400, 1200, 1200, 'Kids are counting the days. Lisa requested.', 'returning'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Patricia Morgan'), 'confirmed', '2026-05-20', '2026-05-23', r_yellowstone, pk_weekend, 1, 2400, 1200, 1200, 'First trip! Pair with Mike or Lisa. Vegetarian, tree nut allergy.', 'website'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Emily Sato'), 'confirmed', '2026-06-01', '2026-06-04', r_firehole, pk_weekend, 1, 2400, 1200, 1200, 'Vegan. Gift trip. Needs very patient guide.', 'website'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Dr. Thomas Wright'), 'confirmed', '2026-09-10', '2026-09-17', r_wulff, pk_angler, 1, 5750, 2875, 2875, 'Referred by Dr. Nakamura. Dry fly purist. Requested Emma.', 'referral'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Dr. Richard Nakamura'), 'confirmed', '2026-09-14', '2026-09-21', r_madison, pk_angler, 1, 5500, 2750, 2750, 'Annual September trip. Overlap with Dr. Wright — they''re friends.', 'returning'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Henry Blackwood'), 'confirmed', '2026-05-15', '2026-05-18', r_beaverhead, pk_weekend, 1, 2400, 1200, 1200, 'Scouting trip. Show him the best of what we offer.', 'industry'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Amanda Foster'), 'confirmed', '2026-07-01', '2026-07-05', r_wulff, pk_premium, 1, 0, 0, 0, 'COMPED. Travel writer. Give her the full experience. Wulff Suite.', 'press'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'The Anderson Group'), 'confirmed', '2026-09-19', '2026-09-22', r_gallatin, pk_corporate, 6, 12500, 6250, 6250, 'Annual corporate retreat. Meeting room + team dinner 9/20.', 'corporate'),

  -- Inquiries (not yet confirmed)
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Rachel Kim'), 'inquiry', '2026-08-20', '2026-08-23', null, pk_weekend, 2, 2400, 0, 2400, 'Honeymoon trip. Husband inquired. Need to follow up.', 'website'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'Susan Chang'), 'inquiry', '2026-06-15', '2026-06-22', null, pk_angler, 1, 5500, 0, 5500, 'Sabbatical trip. Interested but hasn''t committed yet.', 'website'),
  (v_lodge_id, (select id from guests where lodge_id = v_lodge_id and name = 'William Thatcher'), 'inquiry', '2026-10-01', '2026-10-04', null, pk_corporate, 8, 12500, 0, 12500, 'Another corporate group. Wants to see availability for 8.', 'direct');

-- ============================================
-- SEASONAL RATES
-- ============================================

insert into seasonal_rates (lodge_id, name, start_date, end_date, multiplier, applies_to) values
  (v_lodge_id, 'Peak Season (Jul-Aug)',   '2026-07-01', '2026-08-31', 1.25, 'room'),
  (v_lodge_id, 'Shoulder Season (Jun/Sep)','2026-06-01', '2026-06-30', 1.10, 'room'),
  (v_lodge_id, 'Off Season (Nov-Apr)',    '2025-11-01', '2026-04-30', 0.80, 'room');

end;
$$;
