import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getGuideGridData,
  getWatersAndEquipment,
} from "@/lib/queries/guides";
import { ScheduleGridShell } from "./_components/schedule-grid-shell";

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

export default async function GuideSchedulePage({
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

  const startDate = params.start
    ? new Date(params.start + "T12:00:00")
    : new Date();
  const endDate = addDays(startDate, 14);

  const [gridData, resources] = await Promise.all([
    getGuideGridData(
      supabase,
      profile.lodge_id,
      toDateString(startDate),
      toDateString(endDate),
    ),
    getWatersAndEquipment(supabase, profile.lodge_id),
  ]);

  return (
    <ScheduleGridShell
      guides={gridData.guides}
      assignments={gridData.assignments}
      availability={gridData.availability}
      waters={resources.waters}
      boats={resources.boats}
      tripTypes={resources.tripTypes}
      initialStart={toDateString(startDate)}
    />
  );
}
