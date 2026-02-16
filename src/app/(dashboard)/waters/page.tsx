import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getWatersByLodge } from "@/lib/queries/waters";
import { WatersShell } from "./_components/waters-shell";

export default async function WatersPage() {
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

  const waters = await getWatersByLodge(supabase, profile.lodge_id);

  return <WatersShell waters={waters} />;
}
