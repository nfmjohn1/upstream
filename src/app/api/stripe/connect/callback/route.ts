import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getConnectAccount, createAccountLink } from "@/lib/stripe/connect";

/**
 * GET /api/stripe/connect/callback
 * Called when a lodge owner returns from Stripe Connect onboarding.
 * Checks whether the account is fully set up and redirects accordingly.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const lodgeId = searchParams.get("lodge_id");
  const refresh = searchParams.get("refresh");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? origin;

  if (!lodgeId) {
    return NextResponse.redirect(`${appUrl}/settings/payments?error=missing_lodge`);
  }

  const supabase = await createClient();

  const { data: lodge } = await supabase
    .from("lodges")
    .select("stripe_account_id")
    .eq("id", lodgeId)
    .single();

  if (!lodge?.stripe_account_id) {
    return NextResponse.redirect(`${appUrl}/settings/payments?error=no_account`);
  }

  // If this is a refresh (user left onboarding incomplete), redirect back to Stripe
  if (refresh) {
    const accountLink = await createAccountLink(
      lodge.stripe_account_id,
      `${appUrl}/api/stripe/connect/callback?lodge_id=${lodgeId}`,
      `${appUrl}/api/stripe/connect/callback?lodge_id=${lodgeId}&refresh=true`,
    );
    return NextResponse.redirect(accountLink.url);
  }

  // Check account status
  const account = await getConnectAccount(lodge.stripe_account_id);

  if (account.details_submitted) {
    return NextResponse.redirect(
      `${appUrl}/settings/payments?success=connected`,
    );
  }

  // Not fully set up yet — redirect to settings with a warning
  return NextResponse.redirect(
    `${appUrl}/settings/payments?error=incomplete`,
  );
}
