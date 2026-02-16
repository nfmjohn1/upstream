import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BookingStatus,
  PaymentStatus,
  PaymentType,
  Guest,
  Package,
  PricingSnapshot,
} from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BookingListItem {
  id: string;
  guest_name: string;
  guest_email: string | null;
  room_name: string | null;
  check_in: string;
  check_out: string;
  party_size: number;
  status: BookingStatus;
  total_amount: number;
  balance_due: number;
  source: string | null;
  created_at: string;
}

export interface BookingGuideDetail {
  id: string;
  guide_name: string;
  date: string;
  water_name: string | null;
  boat_name: string | null;
  trip_type_name: string | null;
}

export interface BookingPayment {
  id: string;
  amount: number;
  type: PaymentType;
  status: PaymentStatus;
  created_at: string;
}

export interface BookingDetail {
  id: string;
  lodge_id: string;
  guest_id: string;
  status: BookingStatus;
  check_in: string;
  check_out: string;
  room_id: string | null;
  package_id: string | null;
  party_size: number;
  total_amount: number;
  deposit_amount: number;
  balance_due: number;
  notes: string | null;
  source: string | null;
  portal_token: string | null;
  pricing_snapshot: PricingSnapshot | null;
  created_at: string;
  updated_at: string;
  guest: Guest;
  room: { id: string; name: string; type: string; capacity: number; rate: number } | null;
  package: Pick<Package, "id" | "name" | "base_rate" | "nights"> | null;
  payments: BookingPayment[];
  guideAssignments: BookingGuideDetail[];
}

export interface CalendarBooking {
  id: string;
  guest_name: string;
  room_id: string | null;
  room_name: string | null;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  party_size: number;
}

export interface GuestSearchResult {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
}

export interface AvailableRoom {
  id: string;
  name: string;
  type: string;
  capacity: number;
  rate: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getBookingsByLodge(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<BookingListItem[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, check_in, check_out, party_size, status, total_amount, balance_due, source, created_at, guest:guests(name, email), room:rooms(name)",
    )
    .eq("lodge_id", lodgeId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getBookingsByLodge:", error.message);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    guest_name: row.guest?.name ?? "Unknown Guest",
    guest_email: row.guest?.email ?? null,
    room_name: row.room?.name ?? null,
    check_in: row.check_in,
    check_out: row.check_out,
    party_size: row.party_size,
    status: row.status,
    total_amount: Number(row.total_amount),
    balance_due: Number(row.balance_due),
    source: row.source,
    created_at: row.created_at,
  }));
}

export async function getBookingById(
  supabase: SupabaseClient,
  bookingId: string,
): Promise<BookingDetail | null> {
  // Fetch booking with guest, room, and package joins
  const { data: booking, error } = await supabase
    .from("bookings")
    .select(
      `*, guest:guests(*), room:rooms(id, name, type, capacity, rate), package:packages(id, name, base_rate, nights)`,
    )
    .eq("id", bookingId)
    .single();

  if (error || !booking) {
    console.error("getBookingById:", error?.message);
    return null;
  }

  // Fetch payments and guide assignments in parallel
  const [paymentsResult, guidesResult] = await Promise.all([
    supabase
      .from("payments")
      .select("id, amount, type, status, created_at")
      .eq("booking_id", bookingId)
      .order("created_at", { ascending: false }),
    supabase
      .from("booking_guides")
      .select(
        "id, date, guide:guides(name), water:waters(name), boat:equipment(name), trip_type:trip_types(name)",
      )
      .eq("booking_id", bookingId)
      .order("date", { ascending: true }),
  ]);

  const payments: BookingPayment[] = (paymentsResult.data ?? []).map(
    (p: any) => ({
      id: p.id,
      amount: Number(p.amount),
      type: p.type,
      status: p.status,
      created_at: p.created_at,
    }),
  );

  const guideAssignments: BookingGuideDetail[] = (
    guidesResult.data ?? []
  ).map((g: any) => ({
    id: g.id,
    guide_name: g.guide?.name ?? "Unknown Guide",
    date: g.date,
    water_name: g.water?.name ?? null,
    boat_name: g.boat?.name ?? null,
    trip_type_name: g.trip_type?.name ?? null,
  }));

  return {
    id: booking.id,
    lodge_id: booking.lodge_id,
    guest_id: booking.guest_id,
    status: booking.status,
    check_in: booking.check_in,
    check_out: booking.check_out,
    room_id: booking.room_id,
    package_id: booking.package_id,
    party_size: booking.party_size,
    total_amount: Number(booking.total_amount),
    deposit_amount: Number(booking.deposit_amount),
    balance_due: Number(booking.balance_due),
    notes: booking.notes,
    source: booking.source,
    portal_token: booking.portal_token ?? null,
    pricing_snapshot: booking.pricing_snapshot ?? null,
    created_at: booking.created_at,
    updated_at: booking.updated_at,
    guest: booking.guest ?? { id: "", lodge_id: "", name: "Unknown", email: null, phone: null, address: null, skill_level: null, dietary: null, allergies: null, gear_needs: null, emergency_contact: null, emergency_phone: null, notes: null, tags: [], lifetime_value: 0, created_at: "" },
    room: booking.room ?? null,
    package: booking.package ?? null,
    payments,
    guideAssignments,
  };
}

export async function getCalendarBookings(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: string,
  endDate: string,
): Promise<CalendarBooking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, room_id, check_in, check_out, status, party_size, guest:guests(name), room:rooms(name)",
    )
    .eq("lodge_id", lodgeId)
    .lt("check_in", endDate)
    .gt("check_out", startDate)
    .in("status", ["inquiry", "confirmed", "checked_in"]);

  if (error) {
    console.error("getCalendarBookings:", error.message);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    guest_name: row.guest?.name ?? "Unknown Guest",
    room_id: row.room_id,
    room_name: row.room?.name ?? null,
    check_in: row.check_in,
    check_out: row.check_out,
    status: row.status,
    party_size: row.party_size,
  }));
}

export async function searchGuests(
  supabase: SupabaseClient,
  lodgeId: string,
  query: string,
): Promise<GuestSearchResult[]> {
  const { data, error } = await supabase
    .from("guests")
    .select("id, name, email, phone")
    .eq("lodge_id", lodgeId)
    .or(`name.ilike.%${query}%,email.ilike.%${query}%`)
    .order("name", { ascending: true })
    .limit(10);

  if (error) {
    console.error("searchGuests:", error.message);
    return [];
  }

  return (data ?? []).map((g: any) => ({
    id: g.id,
    name: g.name,
    email: g.email,
    phone: g.phone,
  }));
}

export async function getAvailableRooms(
  supabase: SupabaseClient,
  lodgeId: string,
  checkIn: string,
  checkOut: string,
  excludeBookingId?: string,
): Promise<AvailableRoom[]> {
  // Get all rooms
  const { data: rooms, error: roomsError } = await supabase
    .from("rooms")
    .select("id, name, type, capacity, rate")
    .eq("lodge_id", lodgeId)
    .order("sort_order", { ascending: true });

  if (roomsError || !rooms) {
    console.error("getAvailableRooms rooms:", roomsError?.message);
    return [];
  }

  // Get conflicting bookings for the date range
  let conflictQuery = supabase
    .from("bookings")
    .select("room_id")
    .eq("lodge_id", lodgeId)
    .not("room_id", "is", null)
    .lt("check_in", checkOut)
    .gt("check_out", checkIn)
    .in("status", ["inquiry", "confirmed", "checked_in"]);

  if (excludeBookingId) {
    conflictQuery = conflictQuery.neq("id", excludeBookingId);
  }

  const { data: conflicts } = await conflictQuery;

  const occupiedRoomIds = new Set(
    (conflicts ?? []).map((c: any) => c.room_id),
  );

  return rooms.filter((r: any) => !occupiedRoomIds.has(r.id));
}

export async function getPackagesByLodge(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<{ id: string; name: string; base_rate: number; nights: number }[]> {
  const { data, error } = await supabase
    .from("packages")
    .select("id, name, base_rate, nights")
    .eq("lodge_id", lodgeId)
    .order("name", { ascending: true });

  if (error) {
    console.error("getPackagesByLodge:", error.message);
    return [];
  }

  return (data ?? []).map((p: any) => ({
    id: p.id,
    name: p.name,
    base_rate: Number(p.base_rate),
    nights: p.nights,
  }));
}
