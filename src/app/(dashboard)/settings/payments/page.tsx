import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getLodgePaymentSettings } from "@/lib/queries/settings";
import { PaymentsShell } from "./_components/payments-shell";

export default async function PaymentsSettingsPage() {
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

  const settings = await getLodgePaymentSettings(supabase, profile.lodge_id);

  if (!settings) redirect("/dashboard");

  return <PaymentsShell settings={settings} />;
}
