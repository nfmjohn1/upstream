import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";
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

  // Use admin client to query/create profile — bypasses RLS for new users
  // who don't yet have a profile row (RLS depends on the profile existing).
  const admin = createAdminClient();

  // Get user profile with lodge_id
  let { data: profile } = await admin
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  // If the DB trigger didn't create the profile/lodge, do it now
  if (!profile?.lodge_id) {
    const lodgeName =
      (user.user_metadata?.lodge_name as string) || "My Lodge";
    const userName = (user.user_metadata?.name as string) || user.email || "";
    const slug =
      lodgeName.toLowerCase().replace(/[^a-z0-9]+/g, "-") +
      "-" +
      Math.random().toString(36).slice(2, 8);

    const { data: newLodge, error: lodgeErr } = await admin
      .from("lodges")
      .insert({ name: lodgeName, slug })
      .select("id")
      .single();

    if (lodgeErr || !newLodge) {
      console.error("[onboarding] lodge insert failed:", lodgeErr);
      redirect("/login?error=lodge_create_failed");
    }

    const { error: profileErr } = await admin.from("users").upsert({
      id: user.id,
      email: user.email!,
      name: userName,
      role: "owner",
      lodge_id: newLodge.id,
    });

    if (profileErr) {
      console.error("[onboarding] profile upsert failed:", profileErr);
      redirect("/login?error=profile_create_failed");
    }

    profile = { lodge_id: newLodge.id };
  }

  // Get lodge data
  const { data: lodge } = await supabase
    .from("lodges")
    .select("*")
    .eq("id", profile.lodge_id)
    .single();

  if (!lodge) {
    redirect("/login?error=lodge_not_found");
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
