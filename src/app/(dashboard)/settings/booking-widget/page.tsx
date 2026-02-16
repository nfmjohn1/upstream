import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { WidgetSettingsShell } from "./_components/widget-settings-shell";

export default async function BookingWidgetSettingsPage() {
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
    .select("slug, name, stripe_account_id, accent_color")
    .eq("id", profile.lodge_id)
    .single();

  if (!lodge) redirect("/dashboard");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return (
    <WidgetSettingsShell
      slug={lodge.slug}
      lodgeName={lodge.name}
      stripeConnected={!!lodge.stripe_account_id}
      appUrl={appUrl}
    />
  );
}
