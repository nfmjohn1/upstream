import type { SupabaseClient } from "@supabase/supabase-js";
import type { Guest, BookingStatus } from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GuestListItem {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  skill_level: Guest["skill_level"];
  dietary: string | null;
  tags: string[];
  lifetime_value: number;
  trip_count: number;
  last_visit: string | null;
  created_at: string;
}

export interface GuestTripSummary {
  id: string;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  room_name: string | null;
  package_name: string | null;
  total_amount: number;
  party_size: number;
  source: string | null;
}

export interface GuestDetail extends Guest {
  trips: GuestTripSummary[];
  trip_count: number;
  last_visit: string | null;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getGuestsByLodge(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<GuestListItem[]> {
  // Fetch all guests
  const { data: guests, error } = await supabase
    .from("guests")
    .select("*")
    .eq("lodge_id", lodgeId)
    .order("name", { ascending: true });

  if (error) {
    console.error("getGuestsByLodge:", error.message);
    return [];
  }

  if (!guests || guests.length === 0) return [];

  // Fetch booking summaries for trip counts and last visit
  const { data: bookings } = await supabase
    .from("bookings")
    .select("guest_id, check_out, status")
    .eq("lodge_id", lodgeId)
    .in("status", ["confirmed", "checked_in", "checked_out", "completed"]);

  // Build per-guest stats
  const statsMap = new Map<
    string,
    { count: number; lastVisit: string | null }
  >();
  for (const b of bookings ?? []) {
    const existing = statsMap.get(b.guest_id) ?? {
      count: 0,
      lastVisit: null,
    };
    existing.count += 1;
    if (!existing.lastVisit || b.check_out > existing.lastVisit) {
      existing.lastVisit = b.check_out;
    }
    statsMap.set(b.guest_id, existing);
  }

  return guests.map((g: any) => {
    const stats = statsMap.get(g.id);
    return {
      id: g.id,
      name: g.name,
      email: g.email,
      phone: g.phone,
      skill_level: g.skill_level,
      dietary: g.dietary,
      tags: g.tags ?? [],
      lifetime_value: Number(g.lifetime_value),
      trip_count: stats?.count ?? 0,
      last_visit: stats?.lastVisit ?? null,
      created_at: g.created_at,
    };
  });
}

export async function getGuestById(
  supabase: SupabaseClient,
  guestId: string,
): Promise<GuestDetail | null> {
  const { data: guest, error } = await supabase
    .from("guests")
    .select("*")
    .eq("id", guestId)
    .single();

  if (error || !guest) {
    console.error("getGuestById:", error?.message);
    return null;
  }

  // Fetch trip history
  const { data: bookings } = await supabase
    .from("bookings")
    .select(
      "id, check_in, check_out, status, total_amount, party_size, source, room:rooms(name), package:packages(name)",
    )
    .eq("guest_id", guestId)
    .order("check_in", { ascending: false });

  const trips: GuestTripSummary[] = (bookings ?? []).map((b: any) => ({
    id: b.id,
    check_in: b.check_in,
    check_out: b.check_out,
    status: b.status,
    room_name: b.room?.name ?? null,
    package_name: b.package?.name ?? null,
    total_amount: Number(b.total_amount),
    party_size: b.party_size,
    source: b.source,
  }));

  const completedTrips = trips.filter((t) =>
    ["confirmed", "checked_in", "checked_out", "completed"].includes(t.status),
  );

  return {
    ...guest,
    tags: guest.tags ?? [],
    lifetime_value: Number(guest.lifetime_value),
    trips,
    trip_count: completedTrips.length,
    last_visit: completedTrips[0]?.check_out ?? null,
  };
}
