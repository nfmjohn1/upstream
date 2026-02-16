import type { SupabaseClient } from "@supabase/supabase-js";
import type { Water } from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WaterWithUsage extends Water {
  todayAnglers: number;
  todayBoats: number;
}

export interface CapacityDay {
  date: string;
  anglers: number;
  boats: number;
}

export interface WaterAssignment {
  id: string;
  date: string;
  guide_name: string;
  guest_name: string;
  boat_name: string | null;
  trip_type_name: string | null;
  booking_id: string;
}

export interface WaterDetail extends Water {
  capacityByDate: CapacityDay[];
  upcomingAssignments: WaterAssignment[];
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

export async function getWatersByLodge(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<WaterWithUsage[]> {
  const today = toDateString(new Date());

  // Fetch all waters
  const { data: waters, error } = await supabase
    .from("waters")
    .select("*")
    .eq("lodge_id", lodgeId)
    .order("name");

  if (error) {
    console.error("getWatersByLodge:", error.message);
    return [];
  }

  if (!waters || waters.length === 0) return [];

  // Fetch today's guide assignments for all waters in this lodge
  const waterIds = waters.map((w: any) => w.id);
  const { data: assignments } = await supabase
    .from("booking_guides")
    .select("water_id, boat_id")
    .in("water_id", waterIds)
    .eq("date", today);

  // Aggregate by water
  const usageMap = new Map<string, { anglers: number; boatIds: Set<string> }>();
  for (const a of assignments ?? []) {
    if (!a.water_id) continue;
    const entry = usageMap.get(a.water_id) ?? { anglers: 0, boatIds: new Set() };
    entry.anglers += 1;
    if (a.boat_id) entry.boatIds.add(a.boat_id);
    usageMap.set(a.water_id, entry);
  }

  return waters.map((water: any) => {
    const usage = usageMap.get(water.id);
    return {
      ...water,
      todayAnglers: usage?.anglers ?? 0,
      todayBoats: usage?.boatIds.size ?? 0,
    };
  });
}

export async function getWaterById(
  supabase: SupabaseClient,
  waterId: string,
): Promise<WaterDetail | null> {
  const today = new Date();
  const todayStr = toDateString(today);

  // Fetch the water
  const { data: water, error } = await supabase
    .from("waters")
    .select("*")
    .eq("id", waterId)
    .single();

  if (error || !water) {
    console.error("getWaterById:", error?.message);
    return null;
  }

  // Build date range: today + 13 more days = 14 days total
  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + 13);
  const endStr = toDateString(endDate);

  // Fetch assignments for this water over the 14-day window
  const [capacityResult, assignmentResult] = await Promise.all([
    supabase
      .from("booking_guides")
      .select("date, boat_id")
      .eq("water_id", waterId)
      .gte("date", todayStr)
      .lte("date", endStr),
    supabase
      .from("booking_guides")
      .select(
        "id, date, booking_id, guide:guides(name), boat:equipment(name), trip_type:trip_types(name), booking:bookings!inner(status, guest:guests(name))",
      )
      .eq("water_id", waterId)
      .gte("date", todayStr)
      .order("date", { ascending: true })
      .limit(50),
  ]);

  // Build capacity by date
  const capacityMap = new Map<string, { anglers: number; boatIds: Set<string> }>();
  for (const row of capacityResult.data ?? []) {
    const entry = capacityMap.get(row.date) ?? { anglers: 0, boatIds: new Set() };
    entry.anglers += 1;
    if (row.boat_id) entry.boatIds.add(row.boat_id);
    capacityMap.set(row.date, entry);
  }

  const capacityByDate: CapacityDay[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dateStr = toDateString(d);
    const entry = capacityMap.get(dateStr);
    capacityByDate.push({
      date: dateStr,
      anglers: entry?.anglers ?? 0,
      boats: entry?.boatIds.size ?? 0,
    });
  }

  // Normalize assignments
  const upcomingAssignments: WaterAssignment[] = (assignmentResult.data ?? []).map(
    (a: any) => ({
      id: a.id,
      date: a.date,
      guide_name: a.guide?.name ?? "Unknown",
      guest_name: a.booking?.guest?.name ?? "Unknown",
      boat_name: a.boat?.name ?? null,
      trip_type_name: a.trip_type?.name ?? null,
      booking_id: a.booking_id,
    }),
  );

  return {
    ...water,
    capacityByDate,
    upcomingAssignments,
  };
}
