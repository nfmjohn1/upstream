import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getBookingById, getPackagesByLodge } from "@/lib/queries/bookings";
import { getLodgePricingData } from "@/lib/queries/pricing";
import { BookingForm } from "../../_components/booking-form";

export default async function EditBookingPage({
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

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) redirect("/onboarding");

  const [booking, packages, rooms, pricingData] = await Promise.all([
    getBookingById(supabase, id),
    getPackagesByLodge(supabase, profile.lodge_id),
    supabase
      .from("rooms")
      .select("id, name, type, capacity, rate")
      .eq("lodge_id", profile.lodge_id)
      .order("sort_order", { ascending: true })
      .then(({ data }) =>
        (data ?? []).map((r: any) => ({
          id: r.id,
          name: r.name,
          type: r.type,
          capacity: r.capacity,
          rate: Number(r.rate),
        })),
      ),
    getLodgePricingData(supabase, profile.lodge_id),
  ]);

  if (!booking) notFound();

  return (
    <BookingForm
      booking={booking}
      packages={packages}
      rooms={rooms}
      pricingData={pricingData}
    />
  );
}
