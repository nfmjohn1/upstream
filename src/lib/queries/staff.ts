import type { SupabaseClient } from "@supabase/supabase-js";
import type { User, StaffInvitation } from "@/types/database";

export async function getTeamMembers(
  supabase: SupabaseClient,
): Promise<User[]> {
  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", (await supabase.auth.getUser()).data.user?.id ?? "")
    .single();

  if (!profile?.lodge_id) return [];

  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("lodge_id", profile.lodge_id)
    .order("created_at", { ascending: true });

  return (data ?? []) as User[];
}

export async function getPendingInvitations(
  supabase: SupabaseClient,
): Promise<StaffInvitation[]> {
  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", (await supabase.auth.getUser()).data.user?.id ?? "")
    .single();

  if (!profile?.lodge_id) return [];

  const { data } = await supabase
    .from("staff_invitations")
    .select("*, inviter:users!invited_by(name, email)")
    .eq("lodge_id", profile.lodge_id)
    .is("accepted_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false });

  return (data ?? []) as StaffInvitation[];
}
