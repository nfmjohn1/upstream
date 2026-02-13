import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { BillingShell } from "./_components/billing-shell";
import type { SubscriptionTier } from "@/types/database";

export default async function BillingSettingsPage() {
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

  const { data: lodge } = await supabase
    .from("lodges")
    .select("id, name, subscription_tier")
    .eq("id", profile.lodge_id)
    .single();

  if (!lodge) redirect("/dashboard");

  return (
    <BillingShell
      lodgeName={lodge.name}
      currentTier={lodge.subscription_tier as SubscriptionTier}
    />
  );
}
