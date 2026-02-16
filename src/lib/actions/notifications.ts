"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { NotificationType } from "@/types/database";

type ActionResult = { success: true } | { error: string };

// ---------------------------------------------------------------------------
// Internal helper — creates a notification for all staff at a lodge
// Uses admin client (bypasses RLS) since this is system-generated.
// ---------------------------------------------------------------------------

export async function createNotification(opts: {
  lodgeId: string;
  type: NotificationType;
  message: string;
  link?: string | null;
}): Promise<void> {
  const admin = createAdminClient();

  // Get all users at this lodge (notify all staff)
  const { data: users } = await admin
    .from("users")
    .select("id")
    .eq("lodge_id", opts.lodgeId);

  if (!users || users.length === 0) return;

  const rows = users.map((u) => ({
    user_id: u.id,
    lodge_id: opts.lodgeId,
    type: opts.type,
    message: opts.message,
    link: opts.link ?? null,
    read: false,
  }));

  const { error } = await admin.from("notifications").insert(rows);
  if (error) {
    console.error("createNotification:", error.message);
  }
}

// ---------------------------------------------------------------------------
// User-facing actions
// ---------------------------------------------------------------------------

async function getAuthUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user;
}

export async function markNotificationRead(id: string): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", user.id)
    .eq("read", false);

  if (error) return { error: error.message };
  return { success: true };
}

export async function deleteNotification(id: string): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  return { success: true };
}
