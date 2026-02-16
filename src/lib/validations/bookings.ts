import { z } from "zod";

// ---------------------------------------------------------------------------
// Booking form schema
// ---------------------------------------------------------------------------

export const bookingSchema = z
  .object({
    guest_id: z.string().min(1, "Guest is required"),
    check_in: z.string().min(1, "Check-in date is required"),
    check_out: z.string().min(1, "Check-out date is required"),
    room_id: z.string().nullable().optional(),
    package_id: z.string().nullable().optional(),
    party_size: z.coerce.number().int().min(1, "At least 1 guest"),
    total_amount: z.coerce.number().min(0, "Must be 0 or more"),
    deposit_amount: z.coerce.number().min(0, "Must be 0 or more"),
    notes: z.string().max(2000).optional(),
    source: z.enum([
      "direct",
      "website",
      "referral",
      "repeat",
      "agent",
      "other",
    ]),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pricing_snapshot: z.any().nullable().optional(),
  })
  .refine((data) => data.check_out > data.check_in, {
    message: "Check-out must be after check-in",
    path: ["check_out"],
  });

export type BookingInput = z.input<typeof bookingSchema>;

// ---------------------------------------------------------------------------
// Status change
// ---------------------------------------------------------------------------

export const bookingStatusSchema = z.object({
  status: z.enum([
    "inquiry",
    "confirmed",
    "checked_in",
    "checked_out",
    "completed",
    "cancelled",
  ]),
});

export type BookingStatusInput = z.infer<typeof bookingStatusSchema>;

// ---------------------------------------------------------------------------
// Quick guest creation (inline from booking form)
// ---------------------------------------------------------------------------

export const quickGuestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
});

export type QuickGuestInput = z.infer<typeof quickGuestSchema>;
