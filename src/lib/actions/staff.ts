"use server";

import { randomBytes } from "crypto";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { inviteStaffSchema, changeRoleSchema } from "@/lib/validations/staff";
import { checkUserLimit } from "@/lib/utils/tier-limits";
import { sendStaffInviteEmail } from "@/lib/email/staff-invite";
import type { SubscriptionTier, UserRole } from "@/types/database";

type ActionResult = { success: true } | { error: string };

async function getCallerContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id, name, role, lodge:lodges(name, subscription_tier)")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) return null;

  const lodge = profile.lodge as unknown as {
    name: string;
    subscription_tier: SubscriptionTier;
  };

  return {
    supabase,
    userId: user.id,
    lodgeId: profile.lodge_id as string,
    userName: profile.name as string,
    userRole: profile.role as UserRole,
    lodgeName: lodge.name,
    tier: lodge.subscription_tier,
  };
}

// ---------------------------------------------------------------------------
// Invite staff member
// ---------------------------------------------------------------------------

export async function inviteStaffMember(
  input: unknown,
): Promise<ActionResult> {
  const ctx = await getCallerContext();
  if (!ctx) return { error: "Not authenticated" };
  if (ctx.userRole !== "owner" && ctx.userRole !== "manager") {
    return { error: "Only owners and managers can invite staff." };
  }

  const validated = inviteStaffSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid input" };
  }

  const { email, role } = validated.data;
  const admin = createAdminClient();

  // Check tier limits (count users + pending invitations)
  const limitCheck = await checkUserLimit(admin, ctx.lodgeId, ctx.tier);
  if (!limitCheck.allowed) {
    return {
      error: `Your ${ctx.tier} plan supports up to ${limitCheck.limit} team members. Upgrade to add more.`,
    };
  }

  // Check if user already exists at this lodge
  const { data: existing } = await admin
    .from("users")
    .select("id")
    .eq("lodge_id", ctx.lodgeId)
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    return { error: "This person is already a member of your lodge." };
  }

  // Check for existing pending invitation
  const { data: existingInvite } = await admin
    .from("staff_invitations")
    .select("id")
    .eq("lodge_id", ctx.lodgeId)
    .eq("email", email)
    .is("accepted_at", null)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (existingInvite) {
    return { error: "An invitation has already been sent to this email." };
  }

  // Generate secure token
  const token = randomBytes(32).toString("hex");

  // Insert invitation (use admin client to bypass RLS for insert)
  const { error: insertErr } = await admin.from("staff_invitations").insert({
    lodge_id: ctx.lodgeId,
    email,
    role,
    token,
    invited_by: ctx.userId,
  });

  if (insertErr) {
    // Handle unique constraint violation (email already invited but expired)
    if (insertErr.code === "23505") {
      // Upsert: delete old expired record and retry
      await admin
        .from("staff_invitations")
        .delete()
        .eq("lodge_id", ctx.lodgeId)
        .eq("email", email);

      const { error: retryErr } = await admin
        .from("staff_invitations")
        .insert({
          lodge_id: ctx.lodgeId,
          email,
          role,
          token,
          invited_by: ctx.userId,
        });

      if (retryErr) return { error: retryErr.message };
    } else {
      return { error: insertErr.message };
    }
  }

  // Send invitation email
  const emailResult = await sendStaffInviteEmail({
    to: email,
    inviterName: ctx.userName,
    lodgeName: ctx.lodgeName,
    role: role as UserRole,
    token,
  });

  if (!emailResult.success) {
    console.error("[staff] Failed to send invite email:", emailResult.error);
    // Don't fail the action — invitation is in DB, they can resend
  }

  revalidatePath("/settings/team");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Revoke invitation
// ---------------------------------------------------------------------------

export async function revokeInvitation(
  invitationId: string,
): Promise<ActionResult> {
  const ctx = await getCallerContext();
  if (!ctx) return { error: "Not authenticated" };
  if (ctx.userRole !== "owner" && ctx.userRole !== "manager") {
    return { error: "Only owners and managers can revoke invitations." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("staff_invitations")
    .delete()
    .eq("id", invitationId)
    .eq("lodge_id", ctx.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/settings/team");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Resend invitation
// ---------------------------------------------------------------------------

export async function resendInvitation(
  invitationId: string,
): Promise<ActionResult> {
  const ctx = await getCallerContext();
  if (!ctx) return { error: "Not authenticated" };
  if (ctx.userRole !== "owner" && ctx.userRole !== "manager") {
    return { error: "Only owners and managers can resend invitations." };
  }

  const admin = createAdminClient();

  // Get the invitation
  const { data: invite, error: fetchErr } = await admin
    .from("staff_invitations")
    .select("*")
    .eq("id", invitationId)
    .eq("lodge_id", ctx.lodgeId)
    .single();

  if (fetchErr || !invite) return { error: "Invitation not found." };

  // Generate a new token and extend expiry
  const newToken = randomBytes(32).toString("hex");
  const { error: updateErr } = await admin
    .from("staff_invitations")
    .update({
      token: newToken,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    })
    .eq("id", invitationId);

  if (updateErr) return { error: updateErr.message };

  // Resend email
  await sendStaffInviteEmail({
    to: invite.email,
    inviterName: ctx.userName,
    lodgeName: ctx.lodgeName,
    role: invite.role,
    token: newToken,
  });

  revalidatePath("/settings/team");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Change staff role
// ---------------------------------------------------------------------------

export async function changeStaffRole(input: unknown): Promise<ActionResult> {
  const ctx = await getCallerContext();
  if (!ctx) return { error: "Not authenticated" };
  if (ctx.userRole !== "owner") {
    return { error: "Only the owner can change staff roles." };
  }

  const validated = changeRoleSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid input" };
  }

  const { userId, newRole } = validated.data;

  if (userId === ctx.userId) {
    return { error: "You cannot change your own role." };
  }

  const admin = createAdminClient();

  // Verify target user is in same lodge
  const { data: target } = await admin
    .from("users")
    .select("lodge_id")
    .eq("id", userId)
    .single();

  if (!target || target.lodge_id !== ctx.lodgeId) {
    return { error: "User not found in your lodge." };
  }

  const { error } = await admin
    .from("users")
    .update({ role: newRole })
    .eq("id", userId);

  if (error) return { error: error.message };

  revalidatePath("/settings/team");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Remove staff member
// ---------------------------------------------------------------------------

export async function removeStaffMember(
  userId: string,
): Promise<ActionResult> {
  const ctx = await getCallerContext();
  if (!ctx) return { error: "Not authenticated" };
  if (ctx.userRole !== "owner") {
    return { error: "Only the owner can remove staff members." };
  }

  if (userId === ctx.userId) {
    return { error: "You cannot remove yourself." };
  }

  const admin = createAdminClient();

  // Verify target is in same lodge
  const { data: target } = await admin
    .from("users")
    .select("lodge_id")
    .eq("id", userId)
    .single();

  if (!target || target.lodge_id !== ctx.lodgeId) {
    return { error: "User not found in your lodge." };
  }

  // Delete from auth.users (cascades to public.users via FK)
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) return { error: error.message };

  revalidatePath("/settings/team");
  return { success: true };
}
