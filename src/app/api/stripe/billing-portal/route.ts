import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createBillingPortalSession } from "@/lib/stripe/subscriptions";

/**
 * POST /api/stripe/billing-portal
 * Creates a Stripe Billing Portal session for managing subscription,
 * payment methods, invoices, and cancellation.
 */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

  const { data: lodge } = await supabase
    .from("lodges")
    .select("stripe_customer_id")
    .eq("id", profile.lodge_id)
    .single();

  if (!lodge?.stripe_customer_id) {
    return NextResponse.json(
      { error: "No billing account. Subscribe to a plan first." },
      { status: 400 },
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const url = await createBillingPortalSession({
    customerId: lodge.stripe_customer_id,
    returnUrl: `${appUrl}/settings/billing`,
  });

  return NextResponse.json({ url });
}
