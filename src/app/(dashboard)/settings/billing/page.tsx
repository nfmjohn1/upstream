import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getBillingInfo } from "@/lib/queries/billing";
import { BillingShell } from "./_components/billing-shell";

export default async function BillingSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; canceled?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id, role")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) redirect("/onboarding");

  const billing = await getBillingInfo(supabase, profile.lodge_id);
  if (!billing) redirect("/dashboard");

  return (
    <BillingShell
      billing={billing}
      isOwner={profile.role === "owner"}
      successMessage={
        params.success === "subscribed"
          ? "Subscription activated! Welcome aboard."
          : undefined
      }
      canceledMessage={
        params.canceled === "true"
          ? "Checkout was canceled. No changes were made."
          : undefined
      }
    />
  );
}
