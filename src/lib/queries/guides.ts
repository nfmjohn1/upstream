import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Guide,
  GuideAvailability,
  GuideAvailabilityStatus,
  BookingStatus,
} from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GuideListItem extends Guide {
  today_status: "on_trip" | GuideAvailabilityStatus;
  today_water: string | null;
  today_guest: string | null;
  days_booked_30: number;
  days_available_30: number;
}

export interface GuideAssignmentSummary {
  id: string;
  booking_id: string;
  guest_name: string;
  date: string;
  water_name: string | null;
  boat_name: string | null;
  trip_type_name: string | null;
  booking_status: BookingStatus;
}

export interface GuideStats {
  total_assignments_30d: number;
  total_assignments_season: number;
  unique_guests: number;
}

export interface GuideDetail extends Guide {
  upcomingAssignments: GuideAssignmentSummary[];
  recentAssignments: GuideAssignmentSummary[];
  availability: GuideAvailability[];
  stats: GuideStats;
}

// Grid-specific types
export interface GuideGridRow {
  id: string;
  name: string;
  photo_url: string | null;
  specialties: string[];
  active: boolean;
}

export interface GuideGridAssignment {
  id: string;
  guide_id: string;
  booking_id: string;
  date: string;
  guest_name: string;
  water_name: string | null;
  trip_type_name: string | null;
  booking_status: BookingStatus;
}

export interface GuideGridAvailability {
  guide_id: string;
  date: string;
  status: GuideAvailabilityStatus;
}

// Payroll types
export interface PayrollAssignment {
  date: string;
  booking_id: string;
  guest_name: string;
  water_name: string | null;
  trip_type_name: string | null;
  booking_total: number;
  calculated_pay: number;
}

export interface GuidePayrollEntry {
  guide_id: string;
  guide_name: string;
  pay_rate: number | null;
  pay_type: "flat" | "percentage" | null;
  assignments: PayrollAssignment[];
  total_days: number;
  total_pay: number;
}

// Booking search for assignment modal
export interface BookingForAssignment {
  id: string;
  guest_name: string;
  check_in: string;
  check_out: string;
  status: BookingStatus;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

function normalizeAssignment(row: any): GuideAssignmentSummary {
  return {
    id: row.id,
    booking_id: row.booking_id,
    guest_name: row.booking?.guest?.name ?? "Unknown Guest",
    date: row.date,
    water_name: row.water?.name ?? null,
    boat_name: row.boat?.name ?? null,
    trip_type_name: row.trip_type?.name ?? null,
    booking_status: row.booking?.status ?? "inquiry",
  };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getGuidesByLodge(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<GuideListItem[]> {
  const today = toDateString(new Date());
  const thirtyDaysAgo = toDateString(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  );

  // Parallel: guides, today's assignments, today's availability, 30-day assignments
  const [guidesResult, todayAssignments, todayAvailability, recentAssignments] =
    await Promise.all([
      supabase
        .from("guides")
        .select("*")
        .eq("lodge_id", lodgeId)
        .order("name", { ascending: true }),
      supabase
        .from("booking_guides")
        .select(
          "guide_id, water:waters(name), booking:bookings!inner(lodge_id, guest:guests(name))",
        )
        .eq("date", today)
        .eq("booking.lodge_id", lodgeId),
      supabase
        .from("guide_availability")
        .select("guide_id, status")
        .eq("date", today)
        .in(
          "guide_id",
          // We'll filter by lodge after, this is just the date filter
          [],
        ),
      supabase
        .from("booking_guides")
        .select("guide_id, date")
        .gte("date", thirtyDaysAgo)
        .lte("date", today),
    ]);

  if (guidesResult.error) {
    console.error("getGuidesByLodge:", guidesResult.error.message);
    return [];
  }

  const guides = guidesResult.data ?? [];
  if (guides.length === 0) return [];

  // Re-fetch today's availability with actual guide IDs
  const guideIds = guides.map((g: any) => g.id);
  const { data: availData } = await supabase
    .from("guide_availability")
    .select("guide_id, status")
    .eq("date", today)
    .in("guide_id", guideIds);

  // Build lookup maps
  const todayAssignmentMap = new Map<
    string,
    { water: string | null; guest: string | null }
  >();
  for (const a of todayAssignments.data ?? []) {
    todayAssignmentMap.set((a as any).guide_id, {
      water: (a as any).water?.name ?? null,
      guest: (a as any).booking?.guest?.name ?? null,
    });
  }

  const todayAvailMap = new Map<string, GuideAvailabilityStatus>();
  for (const a of availData ?? []) {
    todayAvailMap.set(a.guide_id, a.status as GuideAvailabilityStatus);
  }

  // Count 30-day assignments per guide
  const assignmentCounts = new Map<string, number>();
  for (const a of recentAssignments.data ?? []) {
    const key = (a as any).guide_id;
    assignmentCounts.set(key, (assignmentCounts.get(key) ?? 0) + 1);
  }

  return guides.map((guide: any) => {
    const assignment = todayAssignmentMap.get(guide.id);
    const avail = todayAvailMap.get(guide.id);
    const daysBooked = assignmentCounts.get(guide.id) ?? 0;

    let todayStatus: GuideListItem["today_status"] = "available";
    if (assignment) {
      todayStatus = "on_trip";
    } else if (avail && avail !== "available") {
      todayStatus = avail;
    }

    return {
      ...guide,
      today_status: todayStatus,
      today_water: assignment?.water ?? null,
      today_guest: assignment?.guest ?? null,
      days_booked_30: daysBooked,
      days_available_30: 30,
    };
  });
}

export async function getGuideById(
  supabase: SupabaseClient,
  guideId: string,
): Promise<GuideDetail | null> {
  const today = toDateString(new Date());
  const thirtyDaysAgo = toDateString(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  );
  const thirtyDaysFromNow = toDateString(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  );
  // Approximate season: Jan 1 of current year
  const seasonStart = `${new Date().getFullYear()}-01-01`;

  // Fetch guide
  const { data: guide, error } = await supabase
    .from("guides")
    .select("*")
    .eq("id", guideId)
    .single();

  if (error || !guide) {
    console.error("getGuideById:", error?.message);
    return null;
  }

  // Parallel: upcoming, recent, availability, season stats
  const [upcomingResult, recentResult, availResult, seasonResult] =
    await Promise.all([
      supabase
        .from("booking_guides")
        .select(
          "id, booking_id, date, water:waters(name), boat:equipment(name), trip_type:trip_types(name), booking:bookings(status, guest:guests(name))",
        )
        .eq("guide_id", guideId)
        .gte("date", today)
        .order("date", { ascending: true })
        .limit(20),
      supabase
        .from("booking_guides")
        .select(
          "id, booking_id, date, water:waters(name), boat:equipment(name), trip_type:trip_types(name), booking:bookings(status, guest:guests(name))",
        )
        .eq("guide_id", guideId)
        .lt("date", today)
        .order("date", { ascending: false })
        .limit(10),
      supabase
        .from("guide_availability")
        .select("*")
        .eq("guide_id", guideId)
        .gte("date", today)
        .lte("date", thirtyDaysFromNow)
        .order("date", { ascending: true }),
      supabase
        .from("booking_guides")
        .select("id, date, booking:bookings(guest_id)")
        .eq("guide_id", guideId)
        .gte("date", seasonStart),
    ]);

  // 30-day assignment count
  const recentAll =
    recentResult.data?.filter((r: any) => r.date >= thirtyDaysAgo) ?? [];
  const seasonAll = seasonResult.data ?? [];
  const uniqueGuests = new Set(
    seasonAll.map((s: any) => (s as any).booking?.guest_id).filter(Boolean),
  );

  return {
    ...guide,
    upcomingAssignments: (upcomingResult.data ?? []).map(normalizeAssignment),
    recentAssignments: (recentResult.data ?? []).map(normalizeAssignment),
    availability: (availResult.data ?? []) as GuideAvailability[],
    stats: {
      total_assignments_30d: recentAll.length,
      total_assignments_season: seasonAll.length,
      unique_guests: uniqueGuests.size,
    },
  };
}

export async function getGuideGridData(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<{
  guides: GuideGridRow[];
  assignments: GuideGridAssignment[];
  availability: GuideGridAvailability[];
}> {
  // Three parallel queries
  const [guidesResult, assignmentsResult, availResult] = await Promise.all([
    supabase
      .from("guides")
      .select("id, name, photo_url, specialties, active")
      .eq("lodge_id", lodgeId)
      .eq("active", true)
      .order("name", { ascending: true }),
    supabase
      .from("booking_guides")
      .select(
        "id, guide_id, booking_id, date, water:waters(name), trip_type:trip_types(name), booking:bookings!inner(lodge_id, status, guest:guests(name))",
      )
      .gte("date", startDate)
      .lte("date", endDate)
      .eq("booking.lodge_id", lodgeId),
    supabase
      .from("guide_availability")
      .select("guide_id, date, status")
      .gte("date", startDate)
      .lte("date", endDate),
  ]);

  const guides: GuideGridRow[] = (guidesResult.data ?? []).map((g: any) => ({
    id: g.id,
    name: g.name,
    photo_url: g.photo_url,
    specialties: g.specialties ?? [],
    active: g.active,
  }));

  // Filter availability to only our guides
  const guideIds = new Set(guides.map((g) => g.id));

  const assignments: GuideGridAssignment[] = (
    assignmentsResult.data ?? []
  ).map((a: any) => ({
    id: a.id,
    guide_id: a.guide_id,
    booking_id: a.booking_id,
    date: a.date,
    guest_name: a.booking?.guest?.name ?? "Unknown Guest",
    water_name: a.water?.name ?? null,
    trip_type_name: a.trip_type?.name ?? null,
    booking_status: a.booking?.status ?? "inquiry",
  }));

  const availability: GuideGridAvailability[] = (availResult.data ?? [])
    .filter((a: any) => guideIds.has(a.guide_id))
    .map((a: any) => ({
      guide_id: a.guide_id,
      date: a.date,
      status: a.status as GuideAvailabilityStatus,
    }));

  return { guides, assignments, availability };
}

export async function getGuidePayrollData(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<GuidePayrollEntry[]> {
  // Fetch guides and their assignments with booking totals
  const [guidesResult, assignmentsResult] = await Promise.all([
    supabase
      .from("guides")
      .select("id, name, pay_rate, pay_type")
      .eq("lodge_id", lodgeId)
      .eq("active", true)
      .order("name", { ascending: true }),
    supabase
      .from("booking_guides")
      .select(
        "id, guide_id, date, booking_id, water:waters(name), trip_type:trip_types(name), booking:bookings!inner(lodge_id, total_amount, status, guest:guests(name))",
      )
      .gte("date", startDate)
      .lte("date", endDate)
      .eq("booking.lodge_id", lodgeId),
  ]);

  const guides = guidesResult.data ?? [];
  const assignments = assignmentsResult.data ?? [];

  // Count total guide-days per booking (for percentage split)
  const guideDaysPerBooking = new Map<string, number>();
  for (const a of assignments) {
    const bid = (a as any).booking_id;
    guideDaysPerBooking.set(bid, (guideDaysPerBooking.get(bid) ?? 0) + 1);
  }

  // Group assignments by guide
  const assignmentsByGuide = new Map<string, any[]>();
  for (const a of assignments) {
    const gid = (a as any).guide_id;
    if (!assignmentsByGuide.has(gid)) assignmentsByGuide.set(gid, []);
    assignmentsByGuide.get(gid)!.push(a);
  }

  return guides.map((guide: any) => {
    const guideAssignments = assignmentsByGuide.get(guide.id) ?? [];
    const payRate = guide.pay_rate ? Number(guide.pay_rate) : null;
    const payType = guide.pay_type as "flat" | "percentage" | null;

    const payrollAssignments: PayrollAssignment[] = guideAssignments.map(
      (a: any) => {
        const bookingTotal = Number(a.booking?.total_amount ?? 0);
        const totalGuideDays = guideDaysPerBooking.get(a.booking_id) ?? 1;

        let calculatedPay = 0;
        if (payRate !== null && payType === "flat") {
          calculatedPay = payRate;
        } else if (payRate !== null && payType === "percentage") {
          calculatedPay = (payRate / 100) * (bookingTotal / totalGuideDays);
        }

        return {
          date: a.date,
          booking_id: a.booking_id,
          guest_name: a.booking?.guest?.name ?? "Unknown Guest",
          water_name: a.water?.name ?? null,
          trip_type_name: a.trip_type?.name ?? null,
          booking_total: bookingTotal,
          calculated_pay: Math.round(calculatedPay * 100) / 100,
        };
      },
    );

    const totalPay = payrollAssignments.reduce(
      (sum, a) => sum + a.calculated_pay,
      0,
    );

    return {
      guide_id: guide.id,
      guide_name: guide.name,
      pay_rate: payRate,
      pay_type: payType,
      assignments: payrollAssignments,
      total_days: guideAssignments.length,
      total_pay: Math.round(totalPay * 100) / 100,
    };
  });
}

export async function getBookingsForAssignment(
  supabase: SupabaseClient,
  lodgeId: string,
  date: string,
): Promise<BookingForAssignment[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, check_in, check_out, status, guest:guests(name)")
    .eq("lodge_id", lodgeId)
    .lte("check_in", date)
    .gt("check_out", date)
    .in("status", ["confirmed", "checked_in"]);

  if (error) {
    console.error("getBookingsForAssignment:", error.message);
    return [];
  }

  return (data ?? []).map((b: any) => ({
    id: b.id,
    guest_name: b.guest?.name ?? "Unknown Guest",
    check_in: b.check_in,
    check_out: b.check_out,
    status: b.status,
  }));
}

export async function getWatersAndEquipment(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<{
  waters: { id: string; name: string }[];
  boats: { id: string; name: string }[];
  tripTypes: { id: string; name: string }[];
}> {
  const [watersResult, boatsResult, tripTypesResult] = await Promise.all([
    supabase
      .from("waters")
      .select("id, name")
      .eq("lodge_id", lodgeId)
      .order("name"),
    supabase
      .from("equipment")
      .select("id, name")
      .eq("lodge_id", lodgeId)
      .eq("type", "boat")
      .order("name"),
    supabase
      .from("trip_types")
      .select("id, name")
      .eq("lodge_id", lodgeId)
      .order("name"),
  ]);

  return {
    waters: (watersResult.data ?? []) as { id: string; name: string }[],
    boats: (boatsResult.data ?? []) as { id: string; name: string }[],
    tripTypes: (tripTypesResult.data ?? []) as { id: string; name: string }[],
  };
}
