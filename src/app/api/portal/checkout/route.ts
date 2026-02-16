import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { createCheckoutSession } from "@/lib/stripe/connect";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { token, amount, paymentType } = body as {
    token: string;
    amount: number;
    paymentType: "deposit" | "balance";
  };

  if (!token || !amount || !paymentType) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  if (amount <= 0) {
    return NextResponse.json(
      { error: "Amount must be positive" },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();

  // Look up booking
  const { data: booking } = await supabase
    .from("bookings")
    .select("id, lodge_id, guest_id, balance_due, deposit_amount")
    .eq("portal_token", token)
    .single();

  if (!booking) {
    return NextResponse.json(
      { error: "Invalid portal token" },
      { status: 403 },
    );
  }

  // Look up lodge for Stripe account
  const { data: lodge } = await supabase
    .from("lodges")
    .select("stripe_account_id, subscription_tier, name")
    .eq("id", booking.lodge_id)
    .single();

  if (!lodge?.stripe_account_id) {
    return NextResponse.json(
      { error: "Lodge has not set up payments" },
      { status: 400 },
    );
  }

  // Look up guest for email
  const { data: guest } = await supabase
    .from("guests")
    .select("name, email")
    .eq("id", booking.guest_id)
    .single();

  // Build callback URLs
  const origin =
    request.headers.get("origin") ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";

  const session = await createCheckoutSession({
    stripeAccountId: lodge.stripe_account_id,
    subscriptionTier: lodge.subscription_tier,
    bookingId: booking.id,
    guestName: guest?.name ?? "Guest",
    guestEmail: guest?.email ?? null,
    amount,
    paymentType,
    successUrl: `${origin}/portal/${token}?payment=success`,
    cancelUrl: `${origin}/portal/${token}?payment=cancelled`,
  });

  return NextResponse.json({ url: session.url });
}
