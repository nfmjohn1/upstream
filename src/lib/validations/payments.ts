import { z } from "zod";

// ---------------------------------------------------------------------------
// Record a manual payment (cash, check, wire, etc.)
// ---------------------------------------------------------------------------

export const recordPaymentSchema = z.object({
  booking_id: z.string().min(1, "Booking is required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  type: z.enum(["deposit", "balance", "retail"]),
  note: z.string().max(500).optional(),
});

export type RecordPaymentInput = z.input<typeof recordPaymentSchema>;

// ---------------------------------------------------------------------------
// Collect via Stripe Checkout
// ---------------------------------------------------------------------------

export const checkoutSchema = z.object({
  bookingId: z.string().min(1),
  amount: z.coerce.number().positive("Amount must be positive"),
  paymentType: z.enum(["deposit", "balance"]),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;

// ---------------------------------------------------------------------------
// Refund
// ---------------------------------------------------------------------------

export const refundSchema = z.object({
  paymentId: z.string().min(1, "Payment is required"),
  amount: z.coerce.number().positive("Refund amount must be positive").optional(),
});

export type RefundInput = z.input<typeof refundSchema>;
