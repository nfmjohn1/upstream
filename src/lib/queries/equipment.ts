import type { SupabaseClient } from "@supabase/supabase-js";
import type { Equipment } from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface EquipmentWithUsage extends Equipment {
  todayUsage: number;
}

export interface UsageDay {
  date: string;
  usage: number;
}

export interface EquipmentAssignmentDetail {
  id: string;
  date: string;
  guest_name: string | null;
  guide_name: string | null;
  booking_id: string | null;
  water_name: string | null;
  trip_type_name: string | null;
  notes: string | null;
}

export interface EquipmentDetail extends Equipment {
  usageByDate: UsageDay[];
  upcomingAssignments: EquipmentAssignmentDetail[];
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

export async function getEquipmentByLodge(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<EquipmentWithUsage[]> {
  const today = toDateString(new Date());

  const { data: items, error } = await supabase
    .from("equipment")
    .select("*")
    .eq("lodge_id", lodgeId)
    .order("type")
    .order("name");

  if (error) {
    console.error("getEquipmentByLodge:", error.message);
    return [];
  }

  if (!items || items.length === 0) return [];

  const ids = items.map((e: any) => e.id);

  // Fetch today's usage from both tracking tables in parallel
  const [boatResult, assignmentResult] = await Promise.all([
    // Boats tracked via booking_guides.boat_id
    supabase
      .from("booking_guides")
      .select("boat_id")
      .in("boat_id", ids)
      .eq("date", today),
    // All equipment tracked via equipment_assignments
    supabase
      .from("equipment_assignments")
      .select("equipment_id")
      .in("equipment_id", ids)
      .eq("date", today),
  ]);

  // Count usage per equipment id
  const usageMap = new Map<string, number>();

  for (const row of boatResult.data ?? []) {
    if (!row.boat_id) continue;
    usageMap.set(row.boat_id, (usageMap.get(row.boat_id) ?? 0) + 1);
  }

  for (const row of assignmentResult.data ?? []) {
    if (!row.equipment_id) continue;
    usageMap.set(
      row.equipment_id,
      (usageMap.get(row.equipment_id) ?? 0) + 1,
    );
  }

  return items.map((item: any) => ({
    ...item,
    todayUsage: usageMap.get(item.id) ?? 0,
  }));
}

export async function getEquipmentById(
  supabase: SupabaseClient,
  equipmentId: string,
): Promise<EquipmentDetail | null> {
  const today = new Date();
  const todayStr = toDateString(today);

  const { data: item, error } = await supabase
    .from("equipment")
    .select("*")
    .eq("id", equipmentId)
    .single();

  if (error || !item) {
    console.error("getEquipmentById:", error?.message);
    return null;
  }

  // Build 14-day range
  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + 13);
  const endStr = toDateString(endDate);

  const isBoat = item.type === "boat";

  // Fetch usage and assignments based on equipment type
  if (isBoat) {
    return getBoatDetail(supabase, item, todayStr, endStr, today);
  } else {
    return getGeneralEquipmentDetail(supabase, item, todayStr, endStr, today);
  }
}

// ---------------------------------------------------------------------------
// Boat detail — uses booking_guides table
// ---------------------------------------------------------------------------

async function getBoatDetail(
  supabase: SupabaseClient,
  item: any,
  todayStr: string,
  endStr: string,
  today: Date,
): Promise<EquipmentDetail> {
  const [usageResult, assignmentResult] = await Promise.all([
    supabase
      .from("booking_guides")
      .select("date")
      .eq("boat_id", item.id)
      .gte("date", todayStr)
      .lte("date", endStr),
    supabase
      .from("booking_guides")
      .select(
        "id, date, booking_id, guide:guides(name), water:waters(name), trip_type:trip_types(name), booking:bookings!inner(status, guest:guests(name))",
      )
      .eq("boat_id", item.id)
      .gte("date", todayStr)
      .order("date", { ascending: true })
      .limit(50),
  ]);

  // Build usage-by-date
  const usageMap = new Map<string, number>();
  for (const row of usageResult.data ?? []) {
    usageMap.set(row.date, (usageMap.get(row.date) ?? 0) + 1);
  }

  const usageByDate: UsageDay[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dateStr = toDateString(d);
    usageByDate.push({
      date: dateStr,
      usage: usageMap.get(dateStr) ?? 0,
    });
  }

  // Normalize assignments
  const upcomingAssignments: EquipmentAssignmentDetail[] = (
    assignmentResult.data ?? []
  ).map((a: any) => ({
    id: a.id,
    date: a.date,
    guide_name: a.guide?.name ?? null,
    guest_name: a.booking?.guest?.name ?? null,
    booking_id: a.booking_id,
    water_name: a.water?.name ?? null,
    trip_type_name: a.trip_type?.name ?? null,
    notes: null,
  }));

  return { ...item, usageByDate, upcomingAssignments };
}

// ---------------------------------------------------------------------------
// General equipment detail — uses equipment_assignments table
// ---------------------------------------------------------------------------

async function getGeneralEquipmentDetail(
  supabase: SupabaseClient,
  item: any,
  todayStr: string,
  endStr: string,
  today: Date,
): Promise<EquipmentDetail> {
  const [usageResult, assignmentResult] = await Promise.all([
    supabase
      .from("equipment_assignments")
      .select("date")
      .eq("equipment_id", item.id)
      .gte("date", todayStr)
      .lte("date", endStr),
    supabase
      .from("equipment_assignments")
      .select(
        "id, date, notes, booking_id, guide:guides(name), booking:bookings(guest:guests(name))",
      )
      .eq("equipment_id", item.id)
      .gte("date", todayStr)
      .order("date", { ascending: true })
      .limit(50),
  ]);

  // Build usage-by-date
  const usageMap = new Map<string, number>();
  for (const row of usageResult.data ?? []) {
    usageMap.set(row.date, (usageMap.get(row.date) ?? 0) + 1);
  }

  const usageByDate: UsageDay[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dateStr = toDateString(d);
    usageByDate.push({
      date: dateStr,
      usage: usageMap.get(dateStr) ?? 0,
    });
  }

  // Normalize assignments
  const upcomingAssignments: EquipmentAssignmentDetail[] = (
    assignmentResult.data ?? []
  ).map((a: any) => ({
    id: a.id,
    date: a.date,
    guide_name: a.guide?.name ?? null,
    guest_name: a.booking?.guest?.name ?? null,
    booking_id: a.booking_id,
    water_name: null,
    trip_type_name: null,
    notes: a.notes ?? null,
  }));

  return { ...item, usageByDate, upcomingAssignments };
}
