import type { SupabaseClient } from "@supabase/supabase-js";
import type { SubscriptionTier, SubscriptionStatus } from "@/types/database";

export interface BillingInfo {
  lodgeId: string;
  lodgeName: string;
  subscriptionTier: SubscriptionTier;
  subscriptionStatus: SubscriptionStatus;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  subscriptionPeriodEnd: string | null;
}

export async function getBillingInfo(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<BillingInfo | null> {
  const { data: lodge, error } = await supabase
    .from("lodges")
    .select(
      "id, name, subscription_tier, subscription_status, stripe_customer_id, stripe_subscription_id, subscription_period_end",
    )
    .eq("id", lodgeId)
    .single();

  if (error || !lodge) return null;

  return {
    lodgeId: lodge.id,
    lodgeName: lodge.name,
    subscriptionTier: lodge.subscription_tier,
    subscriptionStatus: lodge.subscription_status,
    stripeCustomerId: lodge.stripe_customer_id,
    stripeSubscriptionId: lodge.stripe_subscription_id,
    subscriptionPeriodEnd: lodge.subscription_period_end,
  };
}
