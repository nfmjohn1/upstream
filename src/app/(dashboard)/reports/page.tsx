import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getReportOverview } from "@/lib/queries/reports";
import { ReportsOverviewShell } from "./_components/reports-overview-shell";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ start?: string; end?: string }>;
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

  // Default to current month
  const now = new Date();
  const defaultStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
  ).getDate();
  const defaultEnd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const startDate = params.start || defaultStart;
  const endDate = params.end || defaultEnd;

  const data = await getReportOverview(
    supabase,
    profile.lodge_id,
    startDate,
    endDate,
  );

  return (
    <ReportsOverviewShell
      data={data}
      startDate={startDate}
      endDate={endDate}
    />
  );
}
