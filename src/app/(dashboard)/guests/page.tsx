import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getGuestsByLodge } from "@/lib/queries/guests";
import { GuestsShell } from "./_components/guests-shell";

export default async function GuestsPage() {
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

  const guests = await getGuestsByLodge(supabase, profile.lodge_id);

  return <GuestsShell guests={guests} />;
}
