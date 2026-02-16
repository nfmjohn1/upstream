import type { SupabaseClient } from "@supabase/supabase-js";
import type { SeasonalRate, DayOfWeekRate, PricingRule } from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LodgePricingData {
  seasonalRates: SeasonalRate[];
  dayOfWeekRates: DayOfWeekRate[];
  pricingRules: PricingRule[];
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getLodgePricingData(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<LodgePricingData> {
  const [seasonalResult, dowResult, rulesResult] = await Promise.all([
    supabase
      .from("seasonal_rates")
      .select("*")
      .eq("lodge_id", lodgeId)
      .order("start_date", { ascending: true }),
    supabase
      .from("day_of_week_rates")
      .select("*")
      .eq("lodge_id", lodgeId),
    supabase
      .from("pricing_rules")
      .select("*")
      .eq("lodge_id", lodgeId)
      .order("created_at", { ascending: true }),
  ]);

  return {
    seasonalRates: (seasonalResult.data ?? []).map((r: any) => ({
      id: r.id,
      lodge_id: r.lodge_id,
      name: r.name,
      start_date: r.start_date,
      end_date: r.end_date,
      multiplier: Number(r.multiplier),
      applies_to: r.applies_to,
      created_at: r.created_at,
    })),
    dayOfWeekRates: (dowResult.data ?? []).map((r: any) => ({
      id: r.id,
      lodge_id: r.lodge_id,
      day_of_week: r.day_of_week,
      multiplier: Number(r.multiplier),
      applies_to: r.applies_to,
    })),
    pricingRules: (rulesResult.data ?? []).map((r: any) => ({
      id: r.id,
      lodge_id: r.lodge_id,
      name: r.name,
      type: r.type,
      discount_percent: Number(r.discount_percent),
      min_days_advance: r.min_days_advance,
      min_past_trips: r.min_past_trips,
      active: r.active,
      created_at: r.created_at,
    })),
  };
}

export async function getGuestTripCount(
  supabase: SupabaseClient,
  guestId: string,
): Promise<number> {
  const { count } = await supabase
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("guest_id", guestId)
    .in("status", ["confirmed", "checked_in", "checked_out", "completed"]);
  return count ?? 0;
}
