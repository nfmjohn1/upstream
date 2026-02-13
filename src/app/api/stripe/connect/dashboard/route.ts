import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createLoginLink } from "@/lib/stripe/connect";

/**
 * POST /api/stripe/connect/dashboard
 * Creates a login link for the lodge's Stripe Express dashboard.
 */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) {
    return NextResponse.json({ error: "No lodge found" }, { status: 400 });
  }

  const { data: lodge } = await supabase
    .from("lodges")
    .select("stripe_account_id")
    .eq("id", profile.lodge_id)
    .single();

  if (!lodge?.stripe_account_id) {
    return NextResponse.json(
      { error: "No Stripe account connected" },
      { status: 400 },
    );
  }

  const loginLink = await createLoginLink(lodge.stripe_account_id);
  return NextResponse.json({ url: loginLink.url });
}
