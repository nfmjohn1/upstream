import { z } from "zod";

// Re-export base guide schema from onboarding
export { guideSchema, type GuideInput } from "@/lib/validations/onboarding";

// Extended guide schema for dashboard CRUD (adds photo_url, active)
export const guideFormSchema = z.object({
  name: z.string().min(1, "Guide name is required"),
  bio: z.string().max(500),
  photo_url: z.string().nullable(),
  specialties: z.array(z.string()),
  pay_rate: z.coerce.number().min(0).nullable(),
  pay_type: z.enum(["flat", "percentage"]).nullable(),
  active: z.boolean(),
});

export type GuideFormInput = z.input<typeof guideFormSchema>;

// Single availability change
export const guideAvailabilitySchema = z.object({
  guide_id: z.string().min(1),
  date: z.string().min(1),
  status: z.enum(["available", "off", "vacation", "sick"]),
});

export type GuideAvailabilityInput = z.infer<typeof guideAvailabilitySchema>;

// Bulk availability (date range)
export const bulkAvailabilitySchema = z.object({
  guide_id: z.string().min(1),
  start_date: z.string().min(1),
  end_date: z.string().min(1),
  status: z.enum(["available", "off", "vacation", "sick"]),
});

export type BulkAvailabilityInput = z.infer<typeof bulkAvailabilitySchema>;

// Guide assignment from scheduling grid
export const guideAssignmentSchema = z.object({
  booking_id: z.string().min(1, "Booking is required"),
  guide_id: z.string().min(1, "Guide is required"),
  date: z.string().min(1, "Date is required"),
  water_id: z.string().nullable(),
  boat_id: z.string().nullable(),
  trip_type_id: z.string().nullable(),
});

export type GuideAssignmentInput = z.infer<typeof guideAssignmentSchema>;
