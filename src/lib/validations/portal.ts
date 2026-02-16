import { z } from "zod/v4";

export const questionnaireSchema = z.object({
  skill_level: z
    .enum(["beginner", "intermediate", "advanced", "expert"])
    .nullable()
    .optional(),
  dietary: z.string().max(500).optional().or(z.literal("")),
  allergies: z.string().max(500).optional().or(z.literal("")),
  gear_needs: z.string().max(500).optional().or(z.literal("")),
  emergency_contact: z.string().max(200).optional().or(z.literal("")),
  emergency_phone: z.string().max(30).optional().or(z.literal("")),
});

export type QuestionnaireInput = z.infer<typeof questionnaireSchema>;

export const documentUploadSchema = z.object({
  type: z.enum(["license", "passport", "other"]),
  name: z.string().min(1, "Name is required").max(200),
});

export type DocumentUploadInput = z.infer<typeof documentUploadSchema>;
