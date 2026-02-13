import type { SupabaseClient } from "@supabase/supabase-js";
import type { SubscriptionTier } from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LodgePaymentSettings {
  lodgeId: string;
  lodgeName: string;
  stripeAccountId: string | null;
  stripeDetailsSubmitted: boolean;
  stripeChargesEnabled: boolean;
  subscriptionTier: SubscriptionTier;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getLodgePaymentSettings(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<LodgePaymentSettings | null> {
  const { data: lodge, error } = await supabase
    .from("lodges")
    .select("id, name, stripe_account_id, subscription_tier")
    .eq("id", lodgeId)
    .single();

  if (error || !lodge) return null;

  // If Stripe account exists, check its status via metadata
  // (We don't call Stripe API from the query layer — that's done client-side or in the API route.)
  return {
    lodgeId: lodge.id,
    lodgeName: lodge.name,
    stripeAccountId: lodge.stripe_account_id,
    stripeDetailsSubmitted: false, // will be updated by the shell
    stripeChargesEnabled: false,
    subscriptionTier: lodge.subscription_tier,
  };
}
