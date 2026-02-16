import type { SupabaseClient } from "@supabase/supabase-js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DailyOccupancy {
  date: string;
  rate: number;
  occupied: number;
  total: number;
}

export interface RoomOccupancy {
  room_id: string;
  room_name: string;
  room_type: string;
  nights_booked: number;
  total_nights: number;
  rate: number;
}

export interface OccupancyStats {
  currentRate: number;
  avgRate: number;
  peakDate: string;
  peakRate: number;
  lowestDate: string;
  lowestRate: number;
  dailyRates: DailyOccupancy[];
  byRoom: RoomOccupancy[];
}

export interface RevenueByMonth {
  month: string;
  label: string;
  revenue: number;
  collected: number;
}

export interface RevenueByDimension {
  id: string;
  name: string;
  revenue: number;
  bookings: number;
}

export interface RevenueSummary {
  total: number;
  collected: number;
  outstanding: number;
  avgPerBooking: number;
  byMonth: RevenueByMonth[];
  byRoom: RevenueByDimension[];
  byGuide: RevenueByDimension[];
  byPackage: RevenueByDimension[];
  bySource: RevenueByDimension[];
}

export interface BookingPipeline {
  inquiry: number;
  confirmed: number;
  checkedIn: number;
  checkedOut: number;
  completed: number;
  cancelled: number;
  totalCreated: number;
  conversionRate: number;
  completionRate: number;
  cancellationRate: number;
}

export interface GuideUtilizationEntry {
  guide_id: string;
  guide_name: string;
  days_booked: number;
  days_in_range: number;
  utilization_rate: number;
  revenue_generated: number;
  unique_guests: number;
}

export interface GuestMetricsSummary {
  totalGuests: number;
  newGuests: number;
  returningGuests: number;
  returnRate: number;
  avgPartySize: number;
  avgBookingValue: number;
  topGuests: {
    guest_id: string;
    guest_name: string;
    bookings: number;
    lifetime_value: number;
  }[];
}

export interface WaterDayUsage {
  date: string;
  anglers: number;
  boats: number;
}

export interface WaterUsageEntry {
  water_id: string;
  water_name: string;
  anglerDays: number;
  boatDays: number;
  maxAnglers: number;
  maxBoats: number;
  utilizationRate: number;
  byDate: WaterDayUsage[];
  species: string[];
}

export interface SeasonalComparison {
  currentYear: {
    revenue: number;
    bookings: number;
    avgOccupancy: number;
    guestCount: number;
  };
  previousYear: {
    revenue: number;
    bookings: number;
    avgOccupancy: number;
    guestCount: number;
  };
  revenueChange: number;
  bookingsChange: number;
  occupancyChange: number;
  guestChange: number;
}

export interface ReportOverview {
  occupancy: OccupancyStats;
  revenue: RevenueSummary;
  pipeline: BookingPipeline;
  guideUtilization: number;
  guestMetrics: GuestMetricsSummary;
  comparison: SeasonalComparison;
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

function daysBetween(start: string, end: string): number {
  const s = new Date(start + "T12:00:00");
  const e = new Date(end + "T12:00:00");
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86400000));
}

function eachDay(start: string, end: string): string[] {
  const days: string[] = [];
  const s = new Date(start + "T12:00:00");
  const e = new Date(end + "T12:00:00");
  const cur = new Date(s);
  while (cur <= e) {
    days.push(toDateString(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

function pctChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function monthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // "YYYY-MM"
}

function monthLabel(key: string): string {
  const d = new Date(key + "-15T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

// ---------------------------------------------------------------------------
// 1. Occupancy Report
// ---------------------------------------------------------------------------

async function getOccupancyReport(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<OccupancyStats> {
  const [bookingsResult, roomsResult] = await Promise.all([
    supabase
      .from("bookings")
      .select("id, room_id, check_in, check_out")
      .eq("lodge_id", lodgeId)
      .lte("check_in", endDate)
      .gt("check_out", startDate)
      .in("status", ["confirmed", "checked_in", "checked_out", "completed"])
      .not("room_id", "is", null),
    supabase
      .from("rooms")
      .select("id, name, type")
      .eq("lodge_id", lodgeId),
  ]);

  const bookings = bookingsResult.data ?? [];
  const rooms = roomsResult.data ?? [];
  const totalRooms = rooms.length || 1;
  const dates = eachDay(startDate, endDate);

  // Daily rates
  const dailyRates: DailyOccupancy[] = dates.map((date) => {
    const occupied = bookings.filter(
      (b: any) => b.check_in <= date && b.check_out > date,
    ).length;
    return {
      date,
      occupied,
      total: totalRooms,
      rate: Math.round((occupied / totalRooms) * 100),
    };
  });

  // Aggregate stats
  const avgRate =
    dailyRates.length > 0
      ? Math.round(
          dailyRates.reduce((s, d) => s + d.rate, 0) / dailyRates.length,
        )
      : 0;

  let peakDate = startDate;
  let peakRate = 0;
  let lowestDate = startDate;
  let lowestRate = 100;

  for (const d of dailyRates) {
    if (d.rate > peakRate) {
      peakRate = d.rate;
      peakDate = d.date;
    }
    if (d.rate < lowestRate) {
      lowestRate = d.rate;
      lowestDate = d.date;
    }
  }

  const currentRate = dailyRates[dailyRates.length - 1]?.rate ?? 0;

  // By room
  const totalNights = dates.length;
  const byRoom: RoomOccupancy[] = rooms.map((room: any) => {
    const nightsBooked = dates.filter((date) =>
      bookings.some(
        (b: any) =>
          b.room_id === room.id && b.check_in <= date && b.check_out > date,
      ),
    ).length;
    return {
      room_id: room.id,
      room_name: room.name,
      room_type: room.type,
      nights_booked: nightsBooked,
      total_nights: totalNights,
      rate: Math.round((nightsBooked / totalNights) * 100),
    };
  });

  byRoom.sort((a, b) => b.rate - a.rate);

  return {
    currentRate,
    avgRate,
    peakDate,
    peakRate,
    lowestDate,
    lowestRate,
    dailyRates,
    byRoom,
  };
}

// ---------------------------------------------------------------------------
// 2. Revenue Report
// ---------------------------------------------------------------------------

async function getRevenueReport(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<RevenueSummary> {
  const [bookingsResult, paymentsResult, guideAssignResult] = await Promise.all(
    [
      supabase
        .from("bookings")
        .select(
          "id, total_amount, balance_due, party_size, source, room_id, package_id, guest_id, check_in, check_out, room:rooms(name), package:packages(name)",
        )
        .eq("lodge_id", lodgeId)
        .lte("check_in", endDate)
        .gte("check_out", startDate)
        .in("status", [
          "confirmed",
          "checked_in",
          "checked_out",
          "completed",
        ]),
      supabase
        .from("payments")
        .select("amount, type, created_at, booking_id, booking:bookings!inner(lodge_id)")
        .eq("booking.lodge_id", lodgeId)
        .eq("status", "completed")
        .gte("created_at", startDate + "T00:00:00")
        .lte("created_at", endDate + "T23:59:59"),
      supabase
        .from("booking_guides")
        .select("booking_id, guide_id, guide:guides(name)")
        .gte("date", startDate)
        .lte("date", endDate),
    ],
  );

  const bookings = bookingsResult.data ?? [];
  const payments = paymentsResult.data ?? [];

  // Totals
  const total = bookings.reduce(
    (s: number, b: any) => s + Number(b.total_amount),
    0,
  );
  const collected = payments
    .filter((p: any) => p.type !== "refund")
    .reduce((s: number, p: any) => s + Number(p.amount), 0);
  const refunds = payments
    .filter((p: any) => p.type === "refund")
    .reduce((s: number, p: any) => s + Number(p.amount), 0);
  const outstanding = bookings.reduce(
    (s: number, b: any) => s + Number(b.balance_due),
    0,
  );
  const avgPerBooking = bookings.length > 0 ? Math.round(total / bookings.length) : 0;

  // By month (using check_in date)
  const monthMap = new Map<string, { revenue: number; collected: number }>();
  for (const b of bookings) {
    const mk = monthKey((b as any).check_in);
    const entry = monthMap.get(mk) ?? { revenue: 0, collected: 0 };
    entry.revenue += Number((b as any).total_amount);
    monthMap.set(mk, entry);
  }
  for (const p of payments) {
    if ((p as any).type === "refund") continue;
    const mk = monthKey((p as any).created_at.split("T")[0]);
    const entry = monthMap.get(mk) ?? { revenue: 0, collected: 0 };
    entry.collected += Number((p as any).amount);
    monthMap.set(mk, entry);
  }
  const byMonth: RevenueByMonth[] = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, val]) => ({
      month: key,
      label: monthLabel(key),
      revenue: Math.round(val.revenue),
      collected: Math.round(val.collected),
    }));

  // By room
  const roomMap = new Map<string, { name: string; revenue: number; bookings: number }>();
  for (const b of bookings) {
    const rid = (b as any).room_id;
    if (!rid) continue;
    const entry = roomMap.get(rid) ?? {
      name: (b as any).room?.name ?? "Unknown",
      revenue: 0,
      bookings: 0,
    };
    entry.revenue += Number((b as any).total_amount);
    entry.bookings += 1;
    roomMap.set(rid, entry);
  }
  const byRoom: RevenueByDimension[] = Array.from(roomMap.entries())
    .map(([id, val]) => ({ id, name: val.name, revenue: Math.round(val.revenue), bookings: val.bookings }))
    .sort((a, b) => b.revenue - a.revenue);

  // By package
  const pkgMap = new Map<string, { name: string; revenue: number; bookings: number }>();
  for (const b of bookings) {
    const pid = (b as any).package_id;
    if (!pid) continue;
    const entry = pkgMap.get(pid) ?? {
      name: (b as any).package?.name ?? "Unknown",
      revenue: 0,
      bookings: 0,
    };
    entry.revenue += Number((b as any).total_amount);
    entry.bookings += 1;
    pkgMap.set(pid, entry);
  }
  const byPackage: RevenueByDimension[] = Array.from(pkgMap.entries())
    .map(([id, val]) => ({ id, name: val.name, revenue: Math.round(val.revenue), bookings: val.bookings }))
    .sort((a, b) => b.revenue - a.revenue);

  // By guide (through booking_guides)
  const guideAssigns = guideAssignResult.data ?? [];
  const guideBookingMap = new Map<
    string,
    { name: string; bookingIds: Set<string> }
  >();
  for (const a of guideAssigns) {
    const gid = (a as any).guide_id;
    const entry = guideBookingMap.get(gid) ?? {
      name: (a as any).guide?.name ?? "Unknown",
      bookingIds: new Set<string>(),
    };
    entry.bookingIds.add((a as any).booking_id);
    guideBookingMap.set(gid, entry);
  }
  const bookingAmountMap = new Map<string, number>();
  for (const b of bookings) {
    bookingAmountMap.set((b as any).id, Number((b as any).total_amount));
  }
  const byGuide: RevenueByDimension[] = Array.from(guideBookingMap.entries())
    .map(([id, val]) => {
      let revenue = 0;
      for (const bid of val.bookingIds) {
        revenue += bookingAmountMap.get(bid) ?? 0;
      }
      return {
        id,
        name: val.name,
        revenue: Math.round(revenue),
        bookings: val.bookingIds.size,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  // By source
  const sourceMap = new Map<string, { revenue: number; bookings: number }>();
  for (const b of bookings) {
    const src = (b as any).source || "Direct";
    const entry = sourceMap.get(src) ?? { revenue: 0, bookings: 0 };
    entry.revenue += Number((b as any).total_amount);
    entry.bookings += 1;
    sourceMap.set(src, entry);
  }
  const bySource: RevenueByDimension[] = Array.from(sourceMap.entries())
    .map(([name, val]) => ({
      id: name,
      name,
      revenue: Math.round(val.revenue),
      bookings: val.bookings,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  return {
    total: Math.round(total),
    collected: Math.round(collected - refunds),
    outstanding: Math.round(outstanding),
    avgPerBooking,
    byMonth,
    byRoom,
    byGuide,
    byPackage,
    bySource,
  };
}

// ---------------------------------------------------------------------------
// 3. Booking Pipeline
// ---------------------------------------------------------------------------

async function getBookingPipeline(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<BookingPipeline> {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, status, created_at")
    .eq("lodge_id", lodgeId)
    .gte("created_at", startDate + "T00:00:00")
    .lte("created_at", endDate + "T23:59:59");

  if (error) {
    console.error("getBookingPipeline:", error.message);
  }

  const bookings = data ?? [];
  const counts = {
    inquiry: 0,
    confirmed: 0,
    checked_in: 0,
    checked_out: 0,
    completed: 0,
    cancelled: 0,
  };

  for (const b of bookings) {
    const status = (b as any).status as keyof typeof counts;
    if (status in counts) counts[status]++;
  }

  const totalCreated = bookings.length;
  const confirmed =
    counts.confirmed +
    counts.checked_in +
    counts.checked_out +
    counts.completed;
  const completed = counts.checked_out + counts.completed;

  return {
    inquiry: counts.inquiry,
    confirmed: counts.confirmed,
    checkedIn: counts.checked_in,
    checkedOut: counts.checked_out,
    completed: counts.completed,
    cancelled: counts.cancelled,
    totalCreated,
    conversionRate:
      totalCreated > 0 ? Math.round((confirmed / totalCreated) * 100) : 0,
    completionRate:
      totalCreated > 0 ? Math.round((completed / totalCreated) * 100) : 0,
    cancellationRate:
      totalCreated > 0
        ? Math.round((counts.cancelled / totalCreated) * 100)
        : 0,
  };
}

// ---------------------------------------------------------------------------
// 4. Guide Utilization Report
// ---------------------------------------------------------------------------

async function getGuideUtilizationReport(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<GuideUtilizationEntry[]> {
  const [guidesResult, assignmentsResult] = await Promise.all([
    supabase
      .from("guides")
      .select("id, name")
      .eq("lodge_id", lodgeId)
      .eq("active", true),
    supabase
      .from("booking_guides")
      .select(
        "guide_id, date, booking_id, booking:bookings(total_amount, guest_id)",
      )
      .gte("date", startDate)
      .lte("date", endDate),
  ]);

  const guides = guidesResult.data ?? [];
  const assignments = assignmentsResult.data ?? [];
  const daysInRange = daysBetween(startDate, endDate);

  return guides
    .map((guide: any) => {
      const ga = (assignments as any[]).filter((a) => a.guide_id === guide.id);
      const uniqueDates = new Set(ga.map((a) => a.date));
      const uniqueGuests = new Set(
        ga
          .map((a) => a.booking?.guest_id)
          .filter(Boolean),
      );

      let revenue = 0;
      const seenBookings = new Set<string>();
      for (const a of ga) {
        if (!seenBookings.has(a.booking_id)) {
          seenBookings.add(a.booking_id);
          revenue += Number(a.booking?.total_amount ?? 0);
        }
      }

      return {
        guide_id: guide.id,
        guide_name: guide.name,
        days_booked: uniqueDates.size,
        days_in_range: daysInRange,
        utilization_rate:
          daysInRange > 0
            ? Math.round((uniqueDates.size / daysInRange) * 100)
            : 0,
        revenue_generated: Math.round(revenue),
        unique_guests: uniqueGuests.size,
      };
    })
    .sort(
      (a: GuideUtilizationEntry, b: GuideUtilizationEntry) =>
        b.utilization_rate - a.utilization_rate,
    );
}

// ---------------------------------------------------------------------------
// 5. Guest Metrics
// ---------------------------------------------------------------------------

async function getGuestMetrics(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<GuestMetricsSummary> {
  const [bookingsResult, allGuestBookingsResult, topGuestsResult] =
    await Promise.all([
      // Bookings in range
      supabase
        .from("bookings")
        .select("id, guest_id, party_size, total_amount, created_at")
        .eq("lodge_id", lodgeId)
        .gte("created_at", startDate + "T00:00:00")
        .lte("created_at", endDate + "T23:59:59")
        .in("status", [
          "inquiry",
          "confirmed",
          "checked_in",
          "checked_out",
          "completed",
        ]),
      // All bookings before this period (to identify new vs returning)
      supabase
        .from("bookings")
        .select("guest_id, created_at")
        .eq("lodge_id", lodgeId)
        .lt("created_at", startDate + "T00:00:00")
        .in("status", [
          "confirmed",
          "checked_in",
          "checked_out",
          "completed",
        ]),
      // Top guests by lifetime value
      supabase
        .from("guests")
        .select("id, name, lifetime_value")
        .eq("lodge_id", lodgeId)
        .order("lifetime_value", { ascending: false })
        .limit(5),
    ]);

  const bookings = bookingsResult.data ?? [];
  const priorBookings = allGuestBookingsResult.data ?? [];

  const priorGuestIds = new Set(priorBookings.map((b: any) => b.guest_id));
  const periodGuestIds = new Set(bookings.map((b: any) => b.guest_id));

  const newGuests = Array.from(periodGuestIds).filter(
    (id) => !priorGuestIds.has(id),
  ).length;
  const returningGuests = periodGuestIds.size - newGuests;

  const totalPartySize = bookings.reduce(
    (s: number, b: any) => s + (b.party_size ?? 1),
    0,
  );
  const totalRevenue = bookings.reduce(
    (s: number, b: any) => s + Number(b.total_amount),
    0,
  );

  // Count bookings per guest for top guests
  const guestBookingCounts = new Map<string, number>();
  for (const b of bookings) {
    guestBookingCounts.set(
      (b as any).guest_id,
      (guestBookingCounts.get((b as any).guest_id) ?? 0) + 1,
    );
  }

  const topGuests = (topGuestsResult.data ?? []).map((g: any) => ({
    guest_id: g.id,
    guest_name: g.name,
    bookings: guestBookingCounts.get(g.id) ?? 0,
    lifetime_value: Number(g.lifetime_value ?? 0),
  }));

  return {
    totalGuests: periodGuestIds.size,
    newGuests,
    returningGuests,
    returnRate:
      periodGuestIds.size > 0
        ? Math.round((returningGuests / periodGuestIds.size) * 100)
        : 0,
    avgPartySize:
      bookings.length > 0
        ? Math.round((totalPartySize / bookings.length) * 10) / 10
        : 0,
    avgBookingValue:
      bookings.length > 0 ? Math.round(totalRevenue / bookings.length) : 0,
    topGuests,
  };
}

// ---------------------------------------------------------------------------
// 6. Water Usage Report
// ---------------------------------------------------------------------------

async function getWaterUsageReport(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<WaterUsageEntry[]> {
  const [watersResult, assignmentsResult] = await Promise.all([
    supabase
      .from("waters")
      .select("id, name, max_anglers, max_boats, species")
      .eq("lodge_id", lodgeId),
    supabase
      .from("booking_guides")
      .select(
        "date, water_id, boat_id, booking:bookings(party_size, lodge_id)",
      )
      .gte("date", startDate)
      .lte("date", endDate),
  ]);

  const waters = watersResult.data ?? [];
  const assignments = (assignmentsResult.data ?? []).filter(
    (a: any) => a.booking?.lodge_id === lodgeId,
  );

  return waters
    .map((water: any) => {
      const wa = assignments.filter((a: any) => a.water_id === water.id);

      // Group by date
      const dateMap = new Map<
        string,
        { anglers: number; boats: Set<string> }
      >();
      for (const a of wa) {
        const entry = dateMap.get(a.date) ?? {
          anglers: 0,
          boats: new Set<string>(),
        };
        entry.anglers += (a as any).booking?.party_size ?? 1;
        if ((a as any).boat_id) entry.boats.add((a as any).boat_id);
        dateMap.set(a.date, entry);
      }

      const byDate: WaterDayUsage[] = Array.from(dateMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, val]) => ({
          date,
          anglers: val.anglers,
          boats: val.boats.size,
        }));

      const anglerDays = byDate.reduce((s, d) => s + d.anglers, 0);
      const boatDays = byDate.reduce((s, d) => s + d.boats, 0);
      const daysInRange = daysBetween(startDate, endDate);
      const maxCapacity = (water.max_anglers ?? 1) * daysInRange;

      return {
        water_id: water.id,
        water_name: water.name,
        anglerDays,
        boatDays,
        maxAnglers: water.max_anglers ?? 0,
        maxBoats: water.max_boats ?? 0,
        utilizationRate:
          maxCapacity > 0
            ? Math.round((anglerDays / maxCapacity) * 100)
            : 0,
        byDate,
        species: water.species ?? [],
      };
    })
    .sort(
      (a: WaterUsageEntry, b: WaterUsageEntry) =>
        b.anglerDays - a.anglerDays,
    );
}

// ---------------------------------------------------------------------------
// 7. Seasonal Comparison
// ---------------------------------------------------------------------------

async function getSeasonalComparison(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<SeasonalComparison> {
  // Shift range back 1 year
  const prevStart = shiftYear(startDate, -1);
  const prevEnd = shiftYear(endDate, -1);

  const [currentData, prevData] = await Promise.all([
    getYearSlice(supabase, lodgeId, startDate, endDate),
    getYearSlice(supabase, lodgeId, prevStart, prevEnd),
  ]);

  return {
    currentYear: currentData,
    previousYear: prevData,
    revenueChange: pctChange(currentData.revenue, prevData.revenue),
    bookingsChange: pctChange(currentData.bookings, prevData.bookings),
    occupancyChange: pctChange(currentData.avgOccupancy, prevData.avgOccupancy),
    guestChange: pctChange(currentData.guestCount, prevData.guestCount),
  };
}

function shiftYear(dateStr: string, delta: number): string {
  const parts = dateStr.split("-");
  return `${Number(parts[0]) + delta}-${parts[1]}-${parts[2]}`;
}

async function getYearSlice(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<{
  revenue: number;
  bookings: number;
  avgOccupancy: number;
  guestCount: number;
}> {
  const [bookingsResult, paymentsResult, roomsResult] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "id, guest_id, total_amount, check_in, check_out, room_id",
      )
      .eq("lodge_id", lodgeId)
      .lte("check_in", endDate)
      .gte("check_out", startDate)
      .in("status", ["confirmed", "checked_in", "checked_out", "completed"]),
    supabase
      .from("payments")
      .select("amount, type, booking:bookings!inner(lodge_id)")
      .eq("booking.lodge_id", lodgeId)
      .eq("status", "completed")
      .gte("created_at", startDate + "T00:00:00")
      .lte("created_at", endDate + "T23:59:59"),
    supabase
      .from("rooms")
      .select("id", { count: "exact", head: true })
      .eq("lodge_id", lodgeId),
  ]);

  const bookings = bookingsResult.data ?? [];
  const payments = paymentsResult.data ?? [];
  const totalRooms = roomsResult.count ?? 1;

  const revenue = payments
    .filter((p: any) => p.type !== "refund")
    .reduce((s: number, p: any) => s + Number(p.amount), 0);

  const guestIds = new Set(bookings.map((b: any) => b.guest_id));

  // Compute avg occupancy over the date range (sample up to 60 days)
  const dates = eachDay(startDate, endDate);
  const sampleDates =
    dates.length > 60
      ? dates.filter((_, i) => i % Math.ceil(dates.length / 60) === 0)
      : dates;

  let occupiedTotal = 0;
  for (const date of sampleDates) {
    const occupied = bookings.filter(
      (b: any) =>
        b.room_id && b.check_in <= date && b.check_out > date,
    ).length;
    occupiedTotal += occupied;
  }
  const avgOccupancy =
    sampleDates.length > 0
      ? Math.round((occupiedTotal / (sampleDates.length * totalRooms)) * 100)
      : 0;

  return {
    revenue: Math.round(revenue),
    bookings: bookings.length,
    avgOccupancy,
    guestCount: guestIds.size,
  };
}

// ---------------------------------------------------------------------------
// Orchestrators
// ---------------------------------------------------------------------------

/** Full overview data for /reports */
export async function getReportOverview(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<ReportOverview> {
  const [occupancy, revenue, pipeline, guideEntries, guestMetrics, comparison] =
    await Promise.all([
      getOccupancyReport(supabase, lodgeId, startDate, endDate),
      getRevenueReport(supabase, lodgeId, startDate, endDate),
      getBookingPipeline(supabase, lodgeId, startDate, endDate),
      getGuideUtilizationReport(supabase, lodgeId, startDate, endDate),
      getGuestMetrics(supabase, lodgeId, startDate, endDate),
      getSeasonalComparison(supabase, lodgeId, startDate, endDate),
    ]);

  const avgUtilization =
    guideEntries.length > 0
      ? Math.round(
          guideEntries.reduce((s, g) => s + g.utilization_rate, 0) /
            guideEntries.length,
        )
      : 0;

  return {
    occupancy,
    revenue,
    pipeline,
    guideUtilization: avgUtilization,
    guestMetrics,
    comparison,
  };
}

/** Revenue detail data for /reports/revenue */
export async function getRevenueReportData(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<{ revenue: RevenueSummary; comparison: SeasonalComparison }> {
  const [revenue, comparison] = await Promise.all([
    getRevenueReport(supabase, lodgeId, startDate, endDate),
    getSeasonalComparison(supabase, lodgeId, startDate, endDate),
  ]);
  return { revenue, comparison };
}

/** Occupancy detail data for /reports/occupancy */
export async function getOccupancyReportData(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<{ occupancy: OccupancyStats; comparison: SeasonalComparison }> {
  const [occupancy, comparison] = await Promise.all([
    getOccupancyReport(supabase, lodgeId, startDate, endDate),
    getSeasonalComparison(supabase, lodgeId, startDate, endDate),
  ]);
  return { occupancy, comparison };
}

/** Guide report data for /reports/guides */
export async function getGuideReportData(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<{
  entries: GuideUtilizationEntry[];
  summary: {
    avgUtilization: number;
    totalDaysBooked: number;
    totalRevenue: number;
    activeGuides: number;
  };
}> {
  const entries = await getGuideUtilizationReport(
    supabase,
    lodgeId,
    startDate,
    endDate,
  );

  const totalDaysBooked = entries.reduce((s, e) => s + e.days_booked, 0);
  const totalRevenue = entries.reduce((s, e) => s + e.revenue_generated, 0);
  const avgUtilization =
    entries.length > 0
      ? Math.round(
          entries.reduce((s, e) => s + e.utilization_rate, 0) / entries.length,
        )
      : 0;

  return {
    entries,
    summary: {
      avgUtilization,
      totalDaysBooked,
      totalRevenue,
      activeGuides: entries.length,
    },
  };
}

/** Agency report data for /reports/agency */
export async function getAgencyReportData(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<{
  waterUsage: WaterUsageEntry[];
  guestMetrics: GuestMetricsSummary;
  guideEntries: GuideUtilizationEntry[];
  revenueSummary: { total: number; collected: number };
}> {
  const [waterUsage, guestMetrics, guideEntries, revenue] = await Promise.all([
    getWaterUsageReport(supabase, lodgeId, startDate, endDate),
    getGuestMetrics(supabase, lodgeId, startDate, endDate),
    getGuideUtilizationReport(supabase, lodgeId, startDate, endDate),
    getRevenueReport(supabase, lodgeId, startDate, endDate),
  ]);

  return {
    waterUsage,
    guestMetrics,
    guideEntries,
    revenueSummary: { total: revenue.total, collected: revenue.collected },
  };
}
