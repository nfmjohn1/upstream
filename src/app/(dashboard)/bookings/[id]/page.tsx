import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getBookingById } from "@/lib/queries/bookings";
import { BookingDetailShell } from "../_components/booking-detail-shell";

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const booking = await getBookingById(supabase, id);

  if (!booking) notFound();

  // Check if Stripe is connected for this lodge
  const { data: lodge } = await supabase
    .from("lodges")
    .select("stripe_account_id")
    .eq("id", booking.lodge_id)
    .single();

  const hasStripe = !!lodge?.stripe_account_id;

  return <BookingDetailShell booking={booking} hasStripe={hasStripe} />;
}
