import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getLodgePricingData } from "@/lib/queries/pricing";
import { PricingShell } from "./_components/pricing-shell";

export default async function PricingSettingsPage() {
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

  const pricingData = await getLodgePricingData(supabase, profile.lodge_id);

  return <PricingShell pricingData={pricingData} />;
}
