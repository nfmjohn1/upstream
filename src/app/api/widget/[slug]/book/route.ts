import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getLodgeBySlug } from "@/lib/queries/widget";
import { createCheckoutSession } from "@/lib/stripe/connect";
import { z } from "zod/v4";

const bookSchema = z.object({
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  roomId: z.string().uuid().nullable().optional(),
  packageId: z.string().uuid().nullable().optional(),
  partySize: z.number().int().min(1),
  guestName: z.string().min(1).max(200),
  guestEmail: z.string().email(),
  guestPhone: z.string().max(50).optional(),
  totalAmount: z.number().min(0),
  depositAmount: z.number().min(0),
  pricingSnapshot: z.any().nullable().optional(),
});

/**
 * POST /api/widget/[slug]/book
 * Creates a guest (or finds existing), creates a booking,
 * and returns a Stripe Checkout URL for the deposit.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const lodge = await getLodgeBySlug(slug);

  if (!lodge) {
    return NextResponse.json(
      { error: "Lodge not found" },
      { status: 404 },
    );
  }

  if (!lodge.stripe_account_id) {
    return NextResponse.json(
      { error: "This lodge is not accepting online bookings" },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const parsed = bookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const supabase = createAdminClient();

  // Find or create guest by email within this lodge
  const { data: existingGuest } = await supabase
    .from("guests")
    .select("id")
    .eq("lodge_id", lodge.id)
    .eq("email", data.guestEmail)
    .single();

  let guestId: string;
  if (existingGuest) {
    guestId = existingGuest.id;
    // Update name/phone if changed
    await supabase
      .from("guests")
      .update({
        name: data.guestName,
        ...(data.guestPhone ? { phone: data.guestPhone } : {}),
      })
      .eq("id", guestId);
  } else {
    const { data: newGuest, error: guestError } = await supabase
      .from("guests")
      .insert({
        lodge_id: lodge.id,
        name: data.guestName,
        email: data.guestEmail,
        phone: data.guestPhone ?? null,
        tags: ["website"],
      })
      .select("id")
      .single();

    if (guestError || !newGuest) {
      return NextResponse.json(
        { error: "Failed to create guest record" },
        { status: 500 },
      );
    }
    guestId = newGuest.id;
  }

  // Create booking
  const portalToken = crypto.randomUUID();

  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert({
      lodge_id: lodge.id,
      guest_id: guestId,
      status: "inquiry",
      check_in: data.checkIn,
      check_out: data.checkOut,
      room_id: data.roomId ?? null,
      package_id: data.packageId ?? null,
      party_size: data.partySize,
      total_amount: data.totalAmount,
      deposit_amount: data.depositAmount,
      balance_due: data.totalAmount,
      source: "website",
      portal_token: portalToken,
      pricing_snapshot: data.pricingSnapshot ?? null,
    })
    .select("id")
    .single();

  if (bookingError || !booking) {
    console.error("Widget booking creation failed:", bookingError);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 },
    );
  }

  // Create Stripe Checkout session for the deposit
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await createCheckoutSession({
    stripeAccountId: lodge.stripe_account_id,
    subscriptionTier: lodge.subscription_tier,
    bookingId: booking.id,
    guestName: data.guestName,
    guestEmail: data.guestEmail,
    amount: data.depositAmount,
    paymentType: "deposit",
    successUrl: `${appUrl}/widget/${slug}?booking=${booking.id}&payment=success`,
    cancelUrl: `${appUrl}/widget/${slug}?booking=${booking.id}&payment=cancelled`,
  });

  return NextResponse.json({
    checkoutUrl: session.url,
    bookingId: booking.id,
  });
}
