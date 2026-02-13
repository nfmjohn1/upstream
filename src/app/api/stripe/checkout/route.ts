import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createCheckoutSession } from "@/lib/stripe/connect";

/**
 * POST /api/stripe/checkout
 * Creates a Stripe Checkout session for collecting a deposit or balance payment.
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
  const { bookingId, amount, paymentType } = body as {
    bookingId: string;
    amount: number;
    paymentType: "deposit" | "balance";
  };

  if (!bookingId || !amount || !paymentType) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  // Get user's lodge
  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) {
    return NextResponse.json({ error: "No lodge found" }, { status: 400 });
  }

  // Get lodge + stripe info
  const { data: lodge } = await supabase
    .from("lodges")
    .select("stripe_account_id, subscription_tier")
    .eq("id", profile.lodge_id)
    .single();

  if (!lodge?.stripe_account_id) {
    return NextResponse.json(
      { error: "Stripe not connected. Go to Settings → Payments to connect." },
      { status: 400 },
    );
  }

  // Get booking + guest info
  const { data: booking } = await supabase
    .from("bookings")
    .select("id, guest:guests(name, email)")
    .eq("id", bookingId)
    .eq("lodge_id", profile.lodge_id)
    .single();

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const guest = booking.guest as any;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await createCheckoutSession({
    stripeAccountId: lodge.stripe_account_id,
    subscriptionTier: lodge.subscription_tier,
    bookingId,
    guestName: guest?.name ?? "Guest",
    guestEmail: guest?.email ?? null,
    amount,
    paymentType,
    successUrl: `${appUrl}/bookings/${bookingId}?payment=success`,
    cancelUrl: `${appUrl}/bookings/${bookingId}?payment=cancelled`,
  });

  return NextResponse.json({ url: session.url });
}
