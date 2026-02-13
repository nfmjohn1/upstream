import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { WizardShell } from "./_components/wizard-shell";

interface OnboardingPageProps {
  searchParams: Promise<{ step?: string }>;
}

export default async function OnboardingPage({
  searchParams,
}: OnboardingPageProps) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Get user profile with lodge_id
  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) {
    redirect("/login");
  }

  // Get lodge data
  const { data: lodge } = await supabase
    .from("lodges")
    .select("*")
    .eq("id", profile.lodge_id)
    .single();

  if (!lodge) {
    redirect("/login");
  }

  // If onboarding is already complete, go to dashboard
  if (lodge.onboarding_completed) {
    redirect("/dashboard");
  }

  // Fetch existing data for all entity types in parallel
  const [roomsResult, guidesResult, watersResult, tripTypesResult, packagesResult] =
    await Promise.all([
      supabase
        .from("rooms")
        .select("*")
        .eq("lodge_id", profile.lodge_id)
        .order("sort_order"),
      supabase
        .from("guides")
        .select("*")
        .eq("lodge_id", profile.lodge_id)
        .order("created_at"),
      supabase
        .from("waters")
        .select("*")
        .eq("lodge_id", profile.lodge_id)
        .order("created_at"),
      supabase
        .from("trip_types")
        .select("*")
        .eq("lodge_id", profile.lodge_id)
        .order("created_at"),
      supabase
        .from("packages")
        .select("*")
        .eq("lodge_id", profile.lodge_id)
        .order("created_at"),
    ]);

  // Determine starting step
  const params = await searchParams;
  const requestedStep = params.step ? Number(params.step) : null;
  const currentStep = requestedStep || lodge.onboarding_step + 1;

  return (
    <WizardShell
      lodge={lodge}
      currentStep={Math.min(Math.max(currentStep, 1), 8)}
      existingRooms={roomsResult.data || []}
      existingGuides={guidesResult.data || []}
      existingWaters={watersResult.data || []}
      existingTripTypes={tripTypesResult.data || []}
      existingPackages={packagesResult.data || []}
    />
  );
}
