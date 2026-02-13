import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRoomsByLodge } from "@/lib/queries/rooms";
import { RoomsShell } from "./_components/rooms-shell";

export default async function RoomsPage() {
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

  const rooms = await getRoomsByLodge(supabase, profile.lodge_id);

  return <RoomsShell rooms={rooms} />;
}
