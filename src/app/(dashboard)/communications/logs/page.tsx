import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getEmailLogsByLodge } from "@/lib/queries/email";
import { LogsShell } from "./_components/logs-shell";

export default async function EmailLogsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) redirect("/onboarding");

  const logs = await getEmailLogsByLodge(supabase, profile.lodge_id);

  return <LogsShell logs={logs} />;
}
