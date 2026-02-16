import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  getOrCreateCustomer,
  createSubscriptionCheckout,
  updateSubscription,
} from "@/lib/stripe/subscriptions";
import { PLANS } from "@/lib/stripe/plans";
import type { SubscriptionTier } from "@/types/database";

/**
 * POST /api/stripe/subscribe
 * Creates a Stripe Checkout Session for subscription, or updates an existing subscription.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { targetTier } = body as { targetTier: SubscriptionTier };

  if (!targetTier || !PLANS[targetTier]) {
    return NextResponse.json({ error: "Invalid tier" }, { status: 400 });
  }

  // Get user's lodge and role
  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id, role")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) {
    return NextResponse.json({ error: "No lodge found" }, { status: 400 });
  }

  if (profile.role !== "owner") {
    return NextResponse.json(
      { error: "Only owners can manage billing" },
      { status: 403 },
    );
  }

  // Get lodge
  const { data: lodge } = await supabase
    .from("lodges")
    .select(
      "id, name, email, stripe_customer_id, stripe_subscription_id, subscription_tier",
    )
    .eq("id", profile.lodge_id)
    .single();

  if (!lodge) {
    return NextResponse.json({ error: "Lodge not found" }, { status: 404 });
  }

  if (lodge.subscription_tier === targetTier) {
    return NextResponse.json(
      { error: "Already on this tier" },
      { status: 400 },
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  // Get or create Stripe Customer
  const customerId = await getOrCreateCustomer({
    lodgeId: lodge.id,
    lodgeName: lodge.name,
    email: lodge.email ?? user.email ?? "",
    existingCustomerId: lodge.stripe_customer_id,
  });

  // Save customer ID if newly created
  if (!lodge.stripe_customer_id) {
    await supabase
      .from("lodges")
      .update({ stripe_customer_id: customerId })
      .eq("id", lodge.id);
  }

  // If lodge already has an active subscription, update it in place
  if (lodge.stripe_subscription_id) {
    try {
      await updateSubscription(lodge.stripe_subscription_id, targetTier);
      return NextResponse.json({ updated: true });
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  // No existing subscription — create a Checkout Session
  const url = await createSubscriptionCheckout({
    customerId,
    targetTier,
    lodgeId: lodge.id,
    successUrl: `${appUrl}/settings/billing?success=subscribed`,
    cancelUrl: `${appUrl}/settings/billing?canceled=true`,
  });

  return NextResponse.json({ url });
}
