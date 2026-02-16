import { z } from "zod/v4";

export const notificationTypeEnum = z.enum([
  "new_booking",
  "payment_received",
  "balance_overdue",
  "guide_availability_change",
  "overbooking_warning",
  "waiver_not_signed",
]);

export const createNotificationSchema = z.object({
  userId: z.string().uuid(),
  lodgeId: z.string().uuid(),
  type: notificationTypeEnum,
  message: z.string().min(1),
  link: z.string().nullable().optional(),
});

export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
