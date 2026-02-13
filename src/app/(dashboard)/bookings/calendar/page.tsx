import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCalendarBookings } from "@/lib/queries/bookings";
import { CalendarShell } from "../_components/calendar-shell";

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ start?: string }>;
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

  // Parse start date from search params, default to today
  const startDate = params.start
    ? new Date(params.start + "T12:00:00")
    : new Date();
  const endDate = addDays(startDate, 14);

  const [roomsResult, bookings] = await Promise.all([
    supabase
      .from("rooms")
      .select("id, name, type, capacity, rate")
      .eq("lodge_id", profile.lodge_id)
      .order("sort_order", { ascending: true }),
    getCalendarBookings(
      supabase,
      profile.lodge_id,
      toDateString(startDate),
      toDateString(endDate),
    ),
  ]);

  const rooms = (roomsResult.data ?? []).map((r: any) => ({
    id: r.id,
    name: r.name,
    type: r.type as string,
    capacity: r.capacity as number,
    rate: Number(r.rate),
  }));

  return (
    <CalendarShell
      rooms={rooms}
      bookings={bookings}
      initialStart={toDateString(startDate)}
    />
  );
}
