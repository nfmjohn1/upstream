import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookingStatus } from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DashboardArrival {
  id: string;
  guest_name: string;
  room_name: string;
  party_size: number;
}

export interface DashboardDeparture {
  id: string;
  guest_name: string;
  room_name: string;
  party_size: number;
}

export interface DashboardGuideAssignment {
  id: string;
  guide_name: string;
  guest_name: string;
  water_name: string;
  boat_name: string | null;
}

export interface DashboardRecentBooking {
  id: string;
  guest_name: string;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  total_amount: number;
}

export interface DashboardStats {
  occupancyRate: number;
  revenueThisMonth: number;
  upcomingBookingsCount: number;
  outstandingBalances: number;
  guestsInHouse: number;
  arrivalsToday: number;
}

export interface DashboardSeasonSnapshot {
  totalRevenue: number;
  avgOccupancy: number;
  totalGuests: number;
  returningGuestPct: number;
  guideUtilization: number;
}

export interface DashboardWeekDay {
  label: string;
  date: string;
  occupancy: number;
}

export interface DashboardData {
  arrivals: DashboardArrival[];
  departures: DashboardDeparture[];
  guideAssignments: DashboardGuideAssignment[];
  stats: DashboardStats;
  recentBookings: DashboardRecentBooking[];
  seasonSnapshot: DashboardSeasonSnapshot;
  weeklyOccupancy: DashboardWeekDay[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// ---------------------------------------------------------------------------
// Query functions
// ---------------------------------------------------------------------------

async function getTodayArrivals(
  supabase: SupabaseClient,
  lodgeId: string,
  today: string,
): Promise<DashboardArrival[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, party_size, guest:guests(name), room:rooms(name)")
    .eq("lodge_id", lodgeId)
    .eq("check_in", today)
    .in("status", ["confirmed", "checked_in"])
    .order("created_at", { ascending: true });

  if (error) {
    console.error("getTodayArrivals:", error.message);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    guest_name: row.guest?.name ?? "Unknown Guest",
    room_name: row.room?.name ?? "Unassigned",
    party_size: row.party_size,
  }));
}

async function getTodayDepartures(
  supabase: SupabaseClient,
  lodgeId: string,
  today: string,
): Promise<DashboardDeparture[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, party_size, guest:guests(name), room:rooms(name)")
    .eq("lodge_id", lodgeId)
    .eq("check_out", today)
    .in("status", ["checked_in", "checked_out"])
    .order("created_at", { ascending: true });

  if (error) {
    console.error("getTodayDepartures:", error.message);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    guest_name: row.guest?.name ?? "Unknown Guest",
    room_name: row.room?.name ?? "Unassigned",
    party_size: row.party_size,
  }));
}

async function getTodayGuideAssignments(
  supabase: SupabaseClient,
  today: string,
): Promise<DashboardGuideAssignment[]> {
  const { data, error } = await supabase
    .from("booking_guides")
    .select(
      `id,
       guide:guides(name),
       water:waters(name),
       boat:equipment(name),
       booking:bookings(guest:guests(name))`,
    )
    .eq("date", today);

  if (error) {
    console.error("getTodayGuideAssignments:", error.message);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    guide_name: row.guide?.name ?? "Unknown Guide",
    guest_name: row.booking?.guest?.name ?? "Unknown Guest",
    water_name: row.water?.name ?? "TBD",
    boat_name: row.boat?.name ?? null,
  }));
}

async function getDashboardStats(
  supabase: SupabaseClient,
  lodgeId: string,
  today: string,
): Promise<DashboardStats> {
  const now = new Date();
  const monthStart = toDateString(
    new Date(now.getFullYear(), now.getMonth(), 1),
  );
  const monthEnd = toDateString(
    new Date(now.getFullYear(), now.getMonth() + 1, 0),
  );
  const thirtyDaysOut = toDateString(addDays(now, 30));

  const [
    occupiedResult,
    totalRoomsResult,
    paymentsResult,
    bookingRevenueResult,
    upcomingResult,
    balancesResult,
    inHouseResult,
    arrivalsResult,
  ] = await Promise.all([
    // Rooms occupied tonight
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("lodge_id", lodgeId)
      .lte("check_in", today)
      .gt("check_out", today)
      .in("status", ["confirmed", "checked_in"]),
    // Total rooms
    supabase
      .from("rooms")
      .select("id", { count: "exact", head: true })
      .eq("lodge_id", lodgeId),
    // Revenue from payments this month
    supabase
      .from("payments")
      .select("amount, booking:bookings!inner(lodge_id)")
      .eq("booking.lodge_id", lodgeId)
      .eq("status", "completed")
      .gte("created_at", monthStart + "T00:00:00")
      .lte("created_at", monthEnd + "T23:59:59"),
    // Fallback revenue from bookings this month
    supabase
      .from("bookings")
      .select("total_amount, balance_due")
      .eq("lodge_id", lodgeId)
      .in("status", ["completed", "checked_out", "checked_in"])
      .lte("check_in", monthEnd)
      .gte("check_out", monthStart),
    // Upcoming bookings (next 30 days)
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("lodge_id", lodgeId)
      .gt("check_in", today)
      .lte("check_in", thirtyDaysOut)
      .in("status", ["confirmed", "inquiry"]),
    // Outstanding balances
    supabase
      .from("bookings")
      .select("balance_due")
      .eq("lodge_id", lodgeId)
      .in("status", ["inquiry", "confirmed", "checked_in", "checked_out"])
      .gt("balance_due", 0),
    // Guests in-house (sum party_size)
    supabase
      .from("bookings")
      .select("party_size")
      .eq("lodge_id", lodgeId)
      .eq("status", "checked_in"),
    // Arrivals today count
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("lodge_id", lodgeId)
      .eq("check_in", today)
      .in("status", ["confirmed", "checked_in"]),
  ]);

  const occupied = occupiedResult.count ?? 0;
  const totalRooms = totalRoomsResult.count ?? 0;
  const occupancyRate =
    totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0;

  // Use payments revenue if available, otherwise fall back to booking amounts
  const paymentsRevenue = (paymentsResult.data ?? []).reduce(
    (sum: number, p: any) => sum + Number(p.amount),
    0,
  );
  const bookingRevenue = (bookingRevenueResult.data ?? []).reduce(
    (sum: number, b: any) =>
      sum + (Number(b.total_amount) - Number(b.balance_due)),
    0,
  );
  const revenueThisMonth =
    paymentsRevenue > 0 ? paymentsRevenue : bookingRevenue;

  const outstandingBalances = (balancesResult.data ?? []).reduce(
    (sum: number, b: any) => sum + Number(b.balance_due),
    0,
  );

  const guestsInHouse = (inHouseResult.data ?? []).reduce(
    (sum: number, b: any) => sum + (b.party_size ?? 0),
    0,
  );

  return {
    occupancyRate,
    revenueThisMonth: Math.round(revenueThisMonth),
    upcomingBookingsCount: upcomingResult.count ?? 0,
    outstandingBalances: Math.round(outstandingBalances),
    guestsInHouse,
    arrivalsToday: arrivalsResult.count ?? 0,
  };
}

async function getRecentBookings(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<DashboardRecentBooking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, check_in, check_out, status, total_amount, guest:guests(name)")
    .eq("lodge_id", lodgeId)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) {
    console.error("getRecentBookings:", error.message);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    guest_name: row.guest?.name ?? "Unknown Guest",
    check_in: row.check_in,
    check_out: row.check_out,
    status: row.status,
    total_amount: Number(row.total_amount),
  }));
}

async function getSeasonSnapshot(
  supabase: SupabaseClient,
  lodgeId: string,
  today: string,
): Promise<DashboardSeasonSnapshot> {
  const [allBookingsResult, guestCountResult, returningResult, guidesResult, assignmentsResult, roomsResult] =
    await Promise.all([
      // All bookings for revenue + occupancy calc
      supabase
        .from("bookings")
        .select("total_amount, balance_due, check_in, check_out")
        .eq("lodge_id", lodgeId)
        .in("status", ["completed", "checked_out", "checked_in", "confirmed"]),
      // Total distinct guests
      supabase
        .from("guests")
        .select("id", { count: "exact", head: true })
        .eq("lodge_id", lodgeId),
      // Returning guests (guests with > 1 booking)
      supabase
        .from("bookings")
        .select("guest_id")
        .eq("lodge_id", lodgeId)
        .in("status", ["completed", "checked_out", "checked_in", "confirmed"]),
      // Active guides
      supabase
        .from("guides")
        .select("id", { count: "exact", head: true })
        .eq("lodge_id", lodgeId)
        .eq("active", true),
      // Guide assignments in the last 30 days
      supabase
        .from("booking_guides")
        .select("guide_id, date")
        .gte("date", toDateString(addDays(new Date(), -30)))
        .lte("date", today),
      // Total rooms for occupancy calc
      supabase
        .from("rooms")
        .select("id", { count: "exact", head: true })
        .eq("lodge_id", lodgeId),
    ]);

  // Total revenue collected
  const totalRevenue = (allBookingsResult.data ?? []).reduce(
    (sum: number, b: any) =>
      sum + (Number(b.total_amount) - Number(b.balance_due)),
    0,
  );

  // Total guests
  const totalGuests = guestCountResult.count ?? 0;

  // Returning guest percentage
  const bookingsByGuest = new Map<string, number>();
  for (const b of returningResult.data ?? []) {
    bookingsByGuest.set(b.guest_id, (bookingsByGuest.get(b.guest_id) ?? 0) + 1);
  }
  const guestsWithBookings = bookingsByGuest.size;
  const returningCount = Array.from(bookingsByGuest.values()).filter(
    (c) => c > 1,
  ).length;
  const returningGuestPct =
    guestsWithBookings > 0
      ? Math.round((returningCount / guestsWithBookings) * 100)
      : 0;

  // Average occupancy (last 30 days)
  const totalRooms = roomsResult.count ?? 1;
  const bookings = allBookingsResult.data ?? [];
  let occupiedDays = 0;
  const thirtyDaysAgo = addDays(new Date(), -30);
  for (let i = 0; i < 30; i++) {
    const d = toDateString(addDays(thirtyDaysAgo, i));
    const occupied = bookings.filter(
      (b: any) => b.check_in <= d && b.check_out > d,
    ).length;
    occupiedDays += occupied;
  }
  const avgOccupancy = Math.round((occupiedDays / (30 * totalRooms)) * 100);

  // Guide utilization (assignments / (guides * 30 days))
  const activeGuides = guidesResult.count ?? 0;
  const uniqueAssignmentDays = new Set<string>();
  for (const a of assignmentsResult.data ?? []) {
    uniqueAssignmentDays.add(`${a.guide_id}_${a.date}`);
  }
  const guideUtilization =
    activeGuides > 0
      ? Math.round(
          (uniqueAssignmentDays.size / (activeGuides * 30)) * 100,
        )
      : 0;

  return {
    totalRevenue: Math.round(totalRevenue),
    avgOccupancy,
    totalGuests,
    returningGuestPct,
    guideUtilization,
  };
}

async function getWeeklyOccupancy(
  supabase: SupabaseClient,
  lodgeId: string,
  today: string,
): Promise<DashboardWeekDay[]> {
  const now = new Date();
  const weekEnd = toDateString(addDays(now, 6));

  const [bookingsResult, roomsResult] = await Promise.all([
    supabase
      .from("bookings")
      .select("check_in, check_out")
      .eq("lodge_id", lodgeId)
      .lte("check_in", weekEnd)
      .gt("check_out", today)
      .in("status", ["confirmed", "checked_in"]),
    supabase
      .from("rooms")
      .select("id", { count: "exact", head: true })
      .eq("lodge_id", lodgeId),
  ]);

  const totalRooms = roomsResult.count ?? 1;
  const bookings = bookingsResult.data ?? [];

  const days: DashboardWeekDay[] = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(now, i);
    const ds = toDateString(d);
    const occupied = bookings.filter(
      (b: any) => b.check_in <= ds && b.check_out > ds,
    ).length;
    days.push({
      label: DAY_LABELS[d.getDay()],
      date: ds,
      occupancy: Math.round((occupied / totalRooms) * 100),
    });
  }

  return days;
}

// ---------------------------------------------------------------------------
// Orchestrator
// ---------------------------------------------------------------------------

export async function getDashboardData(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<DashboardData> {
  const today = toDateString(new Date());

  const [
    arrivals,
    departures,
    guideAssignments,
    stats,
    recentBookings,
    seasonSnapshot,
    weeklyOccupancy,
  ] = await Promise.all([
    getTodayArrivals(supabase, lodgeId, today),
    getTodayDepartures(supabase, lodgeId, today),
    getTodayGuideAssignments(supabase, today),
    getDashboardStats(supabase, lodgeId, today),
    getRecentBookings(supabase, lodgeId),
    getSeasonSnapshot(supabase, lodgeId, today),
    getWeeklyOccupancy(supabase, lodgeId, today),
  ]);

  return {
    arrivals,
    departures,
    guideAssignments,
    stats,
    recentBookings,
    seasonSnapshot,
    weeklyOccupancy,
  };
}
