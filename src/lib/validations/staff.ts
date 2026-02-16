import { z } from "zod";

export const inviteStaffSchema = z.object({
  email: z.email("Enter a valid email address"),
  role: z.enum(["manager", "front_desk", "guide", "kitchen"], {
    error: "Select a role",
  }),
});

export type InviteStaffInput = z.input<typeof inviteStaffSchema>;

export const changeRoleSchema = z.object({
  userId: z.string().uuid(),
  newRole: z.enum(["owner", "manager", "front_desk", "guide", "kitchen"]),
});

export type ChangeRoleInput = z.input<typeof changeRoleSchema>;
