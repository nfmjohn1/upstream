import type { SupabaseClient } from "@supabase/supabase-js";
import { PLANS } from "@/lib/stripe/plans";
import type { SubscriptionTier } from "@/types/database";

export interface TierLimitCheck {
  allowed: boolean;
  current: number;
  limit: number; // -1 = unlimited
  resource: string;
}

export async function checkRoomLimit(
  supabase: SupabaseClient,
  lodgeId: string,
  tier: SubscriptionTier,
): Promise<TierLimitCheck> {
  const plan = PLANS[tier];
  if (plan.limits.rooms === -1) {
    return { allowed: true, current: 0, limit: -1, resource: "rooms" };
  }

  const { count } = await supabase
    .from("rooms")
    .select("id", { count: "exact", head: true })
    .eq("lodge_id", lodgeId);

  const current = count ?? 0;
  return {
    allowed: current < plan.limits.rooms,
    current,
    limit: plan.limits.rooms,
    resource: "rooms",
  };
}

export async function checkGuideLimit(
  supabase: SupabaseClient,
  lodgeId: string,
  tier: SubscriptionTier,
): Promise<TierLimitCheck> {
  const plan = PLANS[tier];
  if (plan.limits.guides === -1) {
    return { allowed: true, current: 0, limit: -1, resource: "guides" };
  }

  const { count } = await supabase
    .from("guides")
    .select("id", { count: "exact", head: true })
    .eq("lodge_id", lodgeId)
    .eq("active", true);

  const current = count ?? 0;
  return {
    allowed: current < plan.limits.guides,
    current,
    limit: plan.limits.guides,
    resource: "guides",
  };
}

export async function checkUserLimit(
  supabase: SupabaseClient,
  lodgeId: string,
  tier: SubscriptionTier,
): Promise<TierLimitCheck> {
  const plan = PLANS[tier];
  if (plan.limits.users === -1) {
    return { allowed: true, current: 0, limit: -1, resource: "users" };
  }

  const { count } = await supabase
    .from("users")
    .select("id", { count: "exact", head: true })
    .eq("lodge_id", lodgeId);

  const current = count ?? 0;
  return {
    allowed: current < plan.limits.users,
    current,
    limit: plan.limits.users,
    resource: "users",
  };
}
