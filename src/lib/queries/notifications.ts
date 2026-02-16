import type { SupabaseClient } from "@supabase/supabase-js";
import type { Notification } from "@/types/database";

export async function getNotifications(
  supabase: SupabaseClient,
  userId: string,
  limit = 30,
): Promise<Notification[]> {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("getNotifications:", error.message);
    return [];
  }

  return data ?? [];
}

export async function getUnreadCount(
  supabase: SupabaseClient,
  userId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("read", false);

  if (error) {
    console.error("getUnreadCount:", error.message);
    return 0;
  }

  return count ?? 0;
}
