import { z } from "zod";

export const equipmentSchema = z.object({
  name: z.string().min(1, "Equipment name is required"),
  type: z.enum(["boat", "rod", "waders", "reel", "other"]),
  max_per_day: z.coerce.number().int().min(1, "At least 1"),
  status: z.enum(["available", "in_use", "maintenance"]),
});

export type EquipmentInput = z.infer<typeof equipmentSchema>;
