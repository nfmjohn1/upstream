import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  createConnectAccount,
  createAccountLink,
} from "@/lib/stripe/connect";

/**
 * POST /api/stripe/connect
 * Creates a Stripe Connect Express account for the lodge and returns
 * the onboarding URL.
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

  // Get lodge info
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
    .select("id, name, email, stripe_account_id")
    .eq("id", profile.lodge_id)
    .single();

  if (!lodge) {
    return NextResponse.json({ error: "Lodge not found" }, { status: 404 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  // If already has a Stripe account, create a new account link for re-onboarding
  let accountId = lodge.stripe_account_id;

  if (!accountId) {
    const account = await createConnectAccount(
      lodge.id,
      lodge.email ?? user.email ?? "",
      lodge.name,
    );
    accountId = account.id;

    // Save the Stripe account ID to the lodge
    await supabase
      .from("lodges")
      .update({ stripe_account_id: accountId })
      .eq("id", lodge.id);
  }

  const accountLink = await createAccountLink(
    accountId,
    `${appUrl}/api/stripe/connect/callback?lodge_id=${lodge.id}`,
    `${appUrl}/api/stripe/connect/callback?lodge_id=${lodge.id}&refresh=true`,
  );

  return NextResponse.json({ url: accountLink.url });
}
