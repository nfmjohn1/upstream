"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  seasonalRateSchema,
  dayOfWeekRatesSchema,
  pricingRuleSchema,
  type SeasonalRateInput,
  type DayOfWeekRatesInput,
  type PricingRuleInput,
} from "@/lib/validations/pricing";
import {
  getLodgePricingData,
  getGuestTripCount,
} from "@/lib/queries/pricing";
import type { LodgePricingData } from "@/lib/queries/pricing";

type ActionResult = { success: true } | { error: string };

// ---------------------------------------------------------------------------
// Auth helper
// ---------------------------------------------------------------------------

async function getLodgeId(): Promise<{ lodgeId: string } | { error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Not authenticated" };
  }

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) {
    return { error: "No lodge found" };
  }

  return { lodgeId: profile.lodge_id };
}

// ---------------------------------------------------------------------------
// Seasonal Rates
// ---------------------------------------------------------------------------

export async function createSeasonalRate(
  data: SeasonalRateInput,
): Promise<ActionResult & { id?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = seasonalRateSchema.safeParse(data);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid data" };
  }

  const supabase = await createClient();
  const d = validated.data;

  const { data: row, error } = await supabase
    .from("seasonal_rates")
    .insert({
      lodge_id: result.lodgeId,
      name: d.name,
      start_date: d.start_date,
      end_date: d.end_date,
      multiplier: d.multiplier,
      applies_to: d.applies_to,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/settings/pricing");
  return { success: true, id: row.id };
}

export async function updateSeasonalRate(
  id: string,
  data: SeasonalRateInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = seasonalRateSchema.safeParse(data);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid data" };
  }

  const supabase = await createClient();
  const d = validated.data;

  const { error } = await supabase
    .from("seasonal_rates")
    .update({
      name: d.name,
      start_date: d.start_date,
      end_date: d.end_date,
      multiplier: d.multiplier,
      applies_to: d.applies_to,
    })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/settings/pricing");
  return { success: true };
}

export async function deleteSeasonalRate(id: string): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  const { error } = await supabase
    .from("seasonal_rates")
    .delete()
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/settings/pricing");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Day-of-Week Rates
// ---------------------------------------------------------------------------

export async function saveDayOfWeekRates(
  data: DayOfWeekRatesInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = dayOfWeekRatesSchema.safeParse(data);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid data" };
  }

  const supabase = await createClient();
  const d = validated.data;

  const rows = d.rates.map((r) => ({
    lodge_id: result.lodgeId,
    day_of_week: r.day_of_week,
    multiplier: r.multiplier,
    applies_to: d.applies_to,
  }));

  const { error } = await supabase
    .from("day_of_week_rates")
    .upsert(rows, { onConflict: "lodge_id,day_of_week,applies_to" });

  if (error) return { error: error.message };

  revalidatePath("/settings/pricing");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Pricing Rules
// ---------------------------------------------------------------------------

export async function createPricingRule(
  data: PricingRuleInput,
): Promise<ActionResult & { id?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = pricingRuleSchema.safeParse(data);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid data" };
  }

  const supabase = await createClient();
  const d = validated.data;

  const { data: row, error } = await supabase
    .from("pricing_rules")
    .insert({
      lodge_id: result.lodgeId,
      name: d.name,
      type: d.type,
      discount_percent: d.discount_percent,
      min_days_advance: d.type === "early_bird" ? d.min_days_advance : null,
      min_past_trips: d.type === "returning_guest" ? d.min_past_trips : null,
      active: d.active,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/settings/pricing");
  return { success: true, id: row.id };
}

export async function updatePricingRule(
  id: string,
  data: PricingRuleInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = pricingRuleSchema.safeParse(data);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid data" };
  }

  const supabase = await createClient();
  const d = validated.data;

  const { error } = await supabase
    .from("pricing_rules")
    .update({
      name: d.name,
      type: d.type,
      discount_percent: d.discount_percent,
      min_days_advance: d.type === "early_bird" ? d.min_days_advance : null,
      min_past_trips: d.type === "returning_guest" ? d.min_past_trips : null,
      active: d.active,
    })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/settings/pricing");
  return { success: true };
}

export async function deletePricingRule(id: string): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  const { error } = await supabase
    .from("pricing_rules")
    .delete()
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/settings/pricing");
  return { success: true };
}

export async function togglePricingRule(
  id: string,
  active: boolean,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  const { error } = await supabase
    .from("pricing_rules")
    .update({ active })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/settings/pricing");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Helpers for booking form (callable from client)
// ---------------------------------------------------------------------------

export async function fetchPricingData(): Promise<LodgePricingData | null> {
  const result = await getLodgeId();
  if ("error" in result) return null;

  const supabase = await createClient();
  return getLodgePricingData(supabase, result.lodgeId);
}

export async function fetchGuestTripCount(guestId: string): Promise<number> {
  const result = await getLodgeId();
  if ("error" in result) return 0;

  const supabase = await createClient();
  return getGuestTripCount(supabase, guestId);
}
