import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getEquipmentByLodge } from "@/lib/queries/equipment";
import { EquipmentShell } from "./_components/equipment-shell";

export default async function EquipmentPage() {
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

  const equipment = await getEquipmentByLodge(supabase, profile.lodge_id);

  return <EquipmentShell equipment={equipment} />;
}
