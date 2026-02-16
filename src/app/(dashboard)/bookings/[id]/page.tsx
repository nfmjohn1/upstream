import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getBookingById } from "@/lib/queries/bookings";
import { getWatersAndEquipment } from "@/lib/queries/guides";
import {
  getEmailLogsByBooking,
  getTemplatesByLodge,
} from "@/lib/queries/email";
import { getInvoicesByBooking } from "@/lib/queries/invoices";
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

  // Fetch lodge info, guides, resources, email data, and invoices in parallel
  const [lodgeResult, guidesResult, resources, emailLogs, emailTemplates, invoices] =
    await Promise.all([
      supabase
        .from("lodges")
        .select("name, location, stripe_account_id")
        .eq("id", booking.lodge_id)
        .single(),
      supabase
        .from("guides")
        .select("id, name")
        .eq("lodge_id", booking.lodge_id)
        .eq("active", true)
        .order("name"),
      getWatersAndEquipment(supabase, booking.lodge_id),
      getEmailLogsByBooking(supabase, id),
      getTemplatesByLodge(supabase, booking.lodge_id),
      getInvoicesByBooking(supabase, id),
    ]);

  const hasStripe = !!lodgeResult.data?.stripe_account_id;
  const lodgeName = lodgeResult.data?.name ?? "";
  const lodgeLocation = lodgeResult.data?.location ?? "";
  const guides = (guidesResult.data ?? []) as { id: string; name: string }[];

  return (
    <BookingDetailShell
      booking={booking}
      hasStripe={hasStripe}
      guides={guides}
      waters={resources.waters}
      boats={resources.boats}
      tripTypes={resources.tripTypes}
      emailLogs={emailLogs}
      emailTemplates={emailTemplates}
      invoices={invoices}
      lodgeName={lodgeName}
      lodgeLocation={lodgeLocation}
    />
  );
}
