import { z } from "zod";

// Re-export base room schema from onboarding
export { roomSchema, type RoomInput } from "@/lib/validations/onboarding";

// Status change validation
export const roomStatusSchema = z.object({
  status: z.enum(["available", "occupied", "maintenance", "cleaning"]),
});

export type RoomStatusInput = z.infer<typeof roomStatusSchema>;
