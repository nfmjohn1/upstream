import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";
import type Stripe from "stripe";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

/**
 * POST /api/stripe/webhooks
 * Handles Stripe webhook events for payment lifecycle.
 */
export async function POST(request: Request) {
  const body = await request.text();
  const headersList = await headers();
  const sig = headersList.get("stripe-signature");

  if (!sig || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing signature or webhook secret" },
      { status: 400 },
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 },
    );
  }

  const supabase = await createClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const bookingId = session.metadata?.booking_id;
      const paymentType = session.metadata?.payment_type as
        | "deposit"
        | "balance"
        | undefined;

      if (!bookingId || !paymentType) break;

      const amountDollars = (session.amount_total ?? 0) / 100;

      // Record the payment
      await supabase.from("payments").insert({
        booking_id: bookingId,
        amount: amountDollars,
        type: paymentType,
        stripe_payment_id: session.payment_intent as string,
        status: "completed",
      });

      // Update booking balance_due
      const { data: booking } = await supabase
        .from("bookings")
        .select("balance_due, deposit_amount, status")
        .eq("id", bookingId)
        .single();

      if (booking) {
        const newBalance = Math.max(0, booking.balance_due - amountDollars);
        const updates: Record<string, any> = { balance_due: newBalance };

        // If deposit paid and status is inquiry, auto-confirm
        if (paymentType === "deposit" && booking.status === "inquiry") {
          updates.status = "confirmed";
        }

        await supabase
          .from("bookings")
          .update(updates)
          .eq("id", bookingId);
      }

      // Update guest lifetime value
      const { data: bookingGuest } = await supabase
        .from("bookings")
        .select("guest_id")
        .eq("id", bookingId)
        .single();

      if (bookingGuest) {
        await supabase.rpc("increment_lifetime_value", {
          p_guest_id: bookingGuest.guest_id,
          p_amount: amountDollars,
        });
      }

      break;
    }

    case "charge.refunded": {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId =
        typeof charge.payment_intent === "string"
          ? charge.payment_intent
          : charge.payment_intent?.id;

      if (!paymentIntentId) break;

      // Find the original payment
      const { data: originalPayment } = await supabase
        .from("payments")
        .select("id, booking_id, amount")
        .eq("stripe_payment_id", paymentIntentId)
        .single();

      if (!originalPayment) break;

      const refundedAmountDollars = (charge.amount_refunded ?? 0) / 100;

      // Record the refund as a new payment record
      await supabase.from("payments").insert({
        booking_id: originalPayment.booking_id,
        amount: refundedAmountDollars,
        type: "refund",
        stripe_payment_id: paymentIntentId,
        status: "completed",
      });

      // Update booking balance_due (add refund amount back)
      const { data: booking } = await supabase
        .from("bookings")
        .select("balance_due")
        .eq("id", originalPayment.booking_id)
        .single();

      if (booking) {
        await supabase
          .from("bookings")
          .update({
            balance_due: booking.balance_due + refundedAmountDollars,
          })
          .eq("id", originalPayment.booking_id);
      }

      break;
    }

    case "account.updated": {
      // Stripe Connect account status changed — could log or notify
      break;
    }

    default:
      // Unhandled event type
      break;
  }

  return NextResponse.json({ received: true });
}
