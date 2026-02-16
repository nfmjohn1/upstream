// Re-export base water schema from onboarding
export { waterSchema } from "@/lib/validations/onboarding";

import type { z } from "zod";
import type { waterSchema as _waterSchema } from "@/lib/validations/onboarding";

export type WaterInput = z.infer<typeof _waterSchema>;
