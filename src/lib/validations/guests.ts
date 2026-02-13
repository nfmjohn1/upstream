import { z } from "zod";

// ---------------------------------------------------------------------------
// Guest form schema
// ---------------------------------------------------------------------------

export const guestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().max(30).optional().or(z.literal("")),
  address: z.string().max(500).optional().or(z.literal("")),
  skill_level: z
    .enum(["beginner", "intermediate", "advanced", "expert"])
    .nullable()
    .optional(),
  dietary: z.string().max(500).optional().or(z.literal("")),
  allergies: z.string().max(500).optional().or(z.literal("")),
  gear_needs: z.string().max(500).optional().or(z.literal("")),
  emergency_contact: z.string().max(200).optional().or(z.literal("")),
  emergency_phone: z.string().max(30).optional().or(z.literal("")),
  notes: z.string().max(5000).optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
});

export type GuestInput = z.input<typeof guestSchema>;
