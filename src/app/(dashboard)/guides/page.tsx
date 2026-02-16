import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getGuidesByLodge } from "@/lib/queries/guides";
import { GuidesShell } from "./_components/guides-shell";

export default async function GuidesPage() {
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

  if (!profile?.lodge_id) redirect("/login");

  const guides = await getGuidesByLodge(supabase, profile.lodge_id);

  return <GuidesShell guides={guides} />;
}
