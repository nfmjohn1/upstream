"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  recordPaymentSchema,
  refundSchema,
  type RecordPaymentInput,
  type RefundInput,
} from "@/lib/validations/payments";
import { createRefund } from "@/lib/stripe/connect";
import { sendLifecycleEmail } from "@/lib/actions/email";
import { createNotification } from "@/lib/actions/notifications";

type ActionResult = { success: true } | { error: string };

// ---------------------------------------------------------------------------
// Auth helper
// ---------------------------------------------------------------------------

async function getLodge(): Promise<
  | { lodgeId: string; stripeAccountId: string | null }
  | { error: string }
> {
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

  const { data: lodge } = await supabase
    .from("lodges")
    .select("stripe_account_id")
    .eq("id", profile.lodge_id)
    .single();

  return {
    lodgeId: profile.lodge_id,
    stripeAccountId: lodge?.stripe_account_id ?? null,
  };
}

// ---------------------------------------------------------------------------
// Record a manual payment (cash, check, wire)
// ---------------------------------------------------------------------------

export async function recordPayment(
  data: RecordPaymentInput,
): Promise<ActionResult> {
  const result = await getLodge();
  if ("error" in result) return result;

  const validated = recordPaymentSchema.safeParse(data);
  if (!validated.success) {
    return {
      error: validated.error.issues[0]?.message ?? "Invalid payment data",
    };
  }

  const supabase = await createClient();
  const d = validated.data;

  // Verify the booking belongs to this lodge
  const { data: booking } = await supabase
    .from("bookings")
    .select("id, balance_due, status, guest_id")
    .eq("id", d.booking_id)
    .eq("lodge_id", result.lodgeId)
    .single();

  if (!booking) return { error: "Booking not found" };

  // Insert payment record
  const { error: insertError } = await supabase.from("payments").insert({
    booking_id: d.booking_id,
    amount: d.amount,
    type: d.type,
    stripe_payment_id: null,
    status: "completed",
  });

  if (insertError) return { error: insertError.message };

  // Update booking balance_due
  const newBalance = Math.max(0, booking.balance_due - d.amount);
  const updates: Record<string, any> = { balance_due: newBalance };

  // Auto-confirm if deposit paid and currently inquiry
  if (d.type === "deposit" && booking.status === "inquiry") {
    updates.status = "confirmed";
    // Fire-and-forget confirmation email
    sendLifecycleEmail({
      bookingId: d.booking_id,
      triggerEvent: "booking_confirmed",
    }).catch(() => {});
  }

  await supabase.from("bookings").update(updates).eq("id", booking.id);

  // Update guest lifetime value
  await supabase.rpc("increment_lifetime_value", {
    p_guest_id: booking.guest_id,
    p_amount: d.amount,
  });

  // Notify staff of payment received
  const { data: guest } = await supabase
    .from("guests")
    .select("name")
    .eq("id", booking.guest_id)
    .single();
  const guestName = guest?.name ?? "A guest";
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(d.amount);

  createNotification({
    lodgeId: result.lodgeId,
    type: "payment_received",
    message: `${formatted} ${d.type} payment received from ${guestName}`,
    link: `/bookings/${d.booking_id}`,
  }).catch(() => {});

  // Alert if balance still overdue
  if (newBalance > 0) {
    const { data: bk } = await supabase
      .from("bookings")
      .select("check_in")
      .eq("id", d.booking_id)
      .single();
    const checkIn = bk?.check_in;
    if (checkIn) {
      const daysUntil = Math.floor(
        (new Date(checkIn).getTime() - Date.now()) / 86_400_000,
      );
      if (daysUntil <= 14) {
        const balFormatted = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(newBalance);
        createNotification({
          lodgeId: result.lodgeId,
          type: "balance_overdue",
          message: `${guestName} still owes ${balFormatted} — arriving in ${daysUntil} day${daysUntil !== 1 ? "s" : ""}`,
          link: `/bookings/${d.booking_id}`,
        }).catch(() => {});
      }
    }
  }

  revalidatePath(`/bookings/${d.booking_id}`);
  revalidatePath("/bookings");
  revalidatePath("/dashboard");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Issue a refund (via Stripe if available, otherwise manual)
// ---------------------------------------------------------------------------

export async function issueRefund(
  data: RefundInput,
): Promise<ActionResult> {
  const result = await getLodge();
  if ("error" in result) return result;

  const validated = refundSchema.safeParse(data);
  if (!validated.success) {
    return {
      error: validated.error.issues[0]?.message ?? "Invalid refund data",
    };
  }

  const supabase = await createClient();
  const d = validated.data;

  // Find the payment
  const { data: payment } = await supabase
    .from("payments")
    .select("id, booking_id, amount, stripe_payment_id, type, status")
    .eq("id", d.paymentId)
    .single();

  if (!payment) return { error: "Payment not found" };
  if (payment.status !== "completed") {
    return { error: "Can only refund completed payments" };
  }
  if (payment.type === "refund") {
    return { error: "Cannot refund a refund" };
  }

  // Verify booking belongs to lodge
  const { data: booking } = await supabase
    .from("bookings")
    .select("id, lodge_id, balance_due, guest_id")
    .eq("id", payment.booking_id)
    .single();

  if (!booking || booking.lodge_id !== result.lodgeId) {
    return { error: "Booking not found" };
  }

  const refundAmount = d.amount ?? payment.amount;
  if (refundAmount > payment.amount) {
    return { error: "Refund amount exceeds original payment" };
  }

  // If Stripe payment, process refund through Stripe
  if (payment.stripe_payment_id && result.stripeAccountId) {
    try {
      await createRefund(
        result.stripeAccountId,
        payment.stripe_payment_id,
        Math.round(refundAmount * 100),
      );
    } catch (err: any) {
      return { error: `Stripe refund failed: ${err.message}` };
    }
    // Webhook will record the refund payment — but we also record here for immediacy
  }

  // Record refund payment
  await supabase.from("payments").insert({
    booking_id: payment.booking_id,
    amount: refundAmount,
    type: "refund",
    stripe_payment_id: payment.stripe_payment_id,
    status: "completed",
  });

  // Mark original payment as refunded (if full refund)
  if (refundAmount >= payment.amount) {
    await supabase
      .from("payments")
      .update({ status: "refunded" })
      .eq("id", payment.id);
  }

  // Update booking balance
  await supabase
    .from("bookings")
    .update({ balance_due: booking.balance_due + refundAmount })
    .eq("id", booking.id);

  revalidatePath(`/bookings/${payment.booking_id}`);
  revalidatePath("/bookings");
  revalidatePath("/dashboard");
  return { success: true };
}
