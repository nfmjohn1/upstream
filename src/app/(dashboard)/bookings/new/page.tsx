import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPackagesByLodge } from "@/lib/queries/bookings";
import { getLodgePricingData } from "@/lib/queries/pricing";
import { BookingForm } from "../_components/booking-form";

export default async function NewBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string; date?: string }>;
}) {
  const params = await searchParams;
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

  const [packages, rooms, pricingData] = await Promise.all([
    getPackagesByLodge(supabase, profile.lodge_id),
    // Get all rooms initially (availability will be refined client-side when dates are selected)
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

  return (
    <BookingForm
      packages={packages}
      rooms={rooms}
      pricingData={pricingData}
      defaultRoomId={params.room}
      defaultCheckIn={params.date}
    />
  );
}
