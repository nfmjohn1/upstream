import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getTeamMembers, getPendingInvitations } from "@/lib/queries/staff";
import { hasMinRole } from "@/lib/supabase/rbac";
import { TeamShell } from "./_components/shell";
import type { UserRole } from "@/types/database";

export default async function TeamPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || !hasMinRole(profile.role as UserRole, "manager")) {
    redirect("/dashboard");
  }

  const [members, invitations] = await Promise.all([
    getTeamMembers(supabase),
    getPendingInvitations(supabase),
  ]);

  return (
    <TeamShell
      members={members}
      invitations={invitations}
      currentUserId={user.id}
      currentUserRole={profile.role as UserRole}
    />
  );
}
