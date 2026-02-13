import type { SupabaseClient } from "@supabase/supabase-js";
import type { Room, BookingStatus } from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RoomWithOccupant extends Room {
  current_guest: string | null;
  current_booking_id: string | null;
  checkout_date: string | null;
}

export interface RoomBookingSummary {
  id: string;
  guest_name: string;
  guest_email: string | null;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  party_size: number;
}

export interface RoomDetail extends Room {
  upcomingBookings: RoomBookingSummary[];
  recentBookings: RoomBookingSummary[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

function normalizeBooking(row: any): RoomBookingSummary {
  return {
    id: row.id,
    guest_name: row.guest?.name ?? "Unknown Guest",
    guest_email: row.guest?.email ?? null,
    check_in: row.check_in,
    check_out: row.check_out,
    status: row.status,
    party_size: row.party_size,
  };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getRoomsByLodge(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<RoomWithOccupant[]> {
  const today = toDateString(new Date());

  // Fetch all rooms
  const { data: rooms, error } = await supabase
    .from("rooms")
    .select("*")
    .eq("lodge_id", lodgeId)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getRoomsByLodge:", error.message);
    return [];
  }

  if (!rooms || rooms.length === 0) return [];

  // Fetch current bookings for all rooms (checked_in or confirmed, overlapping today)
  const { data: currentBookings } = await supabase
    .from("bookings")
    .select("id, room_id, check_out, guest:guests(name)")
    .eq("lodge_id", lodgeId)
    .lte("check_in", today)
    .gt("check_out", today)
    .in("status", ["confirmed", "checked_in"]);

  const bookingByRoom = new Map<string, any>();
  for (const b of currentBookings ?? []) {
    if (b.room_id) bookingByRoom.set(b.room_id, b);
  }

  return rooms.map((room: any) => {
    const booking = bookingByRoom.get(room.id);
    return {
      ...room,
      current_guest: booking?.guest?.name ?? null,
      current_booking_id: booking?.id ?? null,
      checkout_date: booking?.check_out ?? null,
    };
  });
}

export async function getRoomById(
  supabase: SupabaseClient,
  roomId: string,
): Promise<RoomDetail | null> {
  const today = toDateString(new Date());

  // Fetch the room
  const { data: room, error } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (error || !room) {
    console.error("getRoomById:", error?.message);
    return null;
  }

  // Fetch upcoming and recent bookings in parallel
  const [upcomingResult, recentResult] = await Promise.all([
    supabase
      .from("bookings")
      .select("id, check_in, check_out, status, party_size, guest:guests(name, email)")
      .eq("room_id", roomId)
      .gt("check_out", today)
      .order("check_in", { ascending: true })
      .limit(10),
    supabase
      .from("bookings")
      .select("id, check_in, check_out, status, party_size, guest:guests(name, email)")
      .eq("room_id", roomId)
      .lte("check_out", today)
      .order("check_out", { ascending: false })
      .limit(5),
  ]);

  return {
    ...room,
    upcomingBookings: (upcomingResult.data ?? []).map(normalizeBooking),
    recentBookings: (recentResult.data ?? []).map(normalizeBooking),
  };
}
