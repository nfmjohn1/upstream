import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getBookingsByLodge } from "@/lib/queries/bookings";
import { BookingsShell } from "./_components/bookings-shell";

export default async function BookingsPage() {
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

  const bookings = await getBookingsByLodge(supabase, profile.lodge_id);

  return <BookingsShell bookings={bookings} />;
}
