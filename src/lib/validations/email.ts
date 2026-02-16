import { z } from "zod";

export const emailTemplateSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  subject: z.string().min(1, "Subject is required").max(200),
  body_html: z.string().min(1, "Body is required"),
  trigger_event: z
    .enum([
      "booking_confirmed",
      "balance_due_reminder",
      "pre_trip_welcome",
      "pre_registration_request",
      "arrival_reminder",
      "post_trip_thankyou",
      "off_season_followup",
    ])
    .nullable(),
  active: z.boolean(),
});

export type EmailTemplateInput = z.input<typeof emailTemplateSchema>;

export const manualSendSchema = z.object({
  booking_id: z.string().min(1),
  template_id: z.string().min(1, "Template is required"),
  to_email: z.string().email("Valid email required"),
});

export type ManualSendInput = z.input<typeof manualSendSchema>;

export const testSendSchema = z.object({
  template_id: z.string().min(1),
  to_email: z.string().email("Valid email required"),
});

export type TestSendInput = z.input<typeof testSendSchema>;
