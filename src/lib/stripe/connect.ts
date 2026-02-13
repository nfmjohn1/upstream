import { stripe, PLATFORM_FEE_PERCENT } from "./server";

/**
 * Create a Stripe Connect Express account for a lodge.
 */
export async function createConnectAccount(
  lodgeId: string,
  lodgeEmail: string,
  lodgeName: string,
) {
  const account = await stripe.accounts.create({
    type: "express",
    email: lodgeEmail,
    business_type: "company",
    company: { name: lodgeName },
    capabilities: {
      card_payments: { requested: true },
      transfers: { requested: true },
    },
    metadata: { lodge_id: lodgeId },
  });

  return account;
}

/**
 * Create an account link for Stripe Connect onboarding.
 */
export async function createAccountLink(
  accountId: string,
  returnUrl: string,
  refreshUrl: string,
) {
  const accountLink = await stripe.accountLinks.create({
    account: accountId,
    return_url: returnUrl,
    refresh_url: refreshUrl,
    type: "account_onboarding",
  });

  return accountLink;
}

/**
 * Retrieve Stripe Connect account details.
 */
export async function getConnectAccount(accountId: string) {
  return stripe.accounts.retrieve(accountId);
}

/**
 * Create a Stripe Connect login link (for express dashboard).
 */
export async function createLoginLink(accountId: string) {
  return stripe.accounts.createLoginLink(accountId);
}

/**
 * Create a Checkout Session for collecting a payment on a booking.
 * Uses Stripe Connect with application_fee_amount for the platform cut.
 */
export async function createCheckoutSession(opts: {
  stripeAccountId: string;
  subscriptionTier: string;
  bookingId: string;
  guestName: string;
  guestEmail: string | null;
  amount: number; // in dollars
  paymentType: "deposit" | "balance";
  successUrl: string;
  cancelUrl: string;
}) {
  const amountCents = Math.round(opts.amount * 100);
  const feePercent = PLATFORM_FEE_PERCENT[opts.subscriptionTier] ?? 3;
  const applicationFee = Math.round(amountCents * (feePercent / 100));

  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${opts.paymentType === "deposit" ? "Deposit" : "Balance Payment"} — ${opts.guestName}`,
              description: `Booking ${opts.bookingId.slice(0, 8)}`,
            },
            unit_amount: amountCents,
          },
          quantity: 1,
        },
      ],
      payment_intent_data: {
        application_fee_amount: applicationFee,
      },
      customer_email: opts.guestEmail ?? undefined,
      success_url: opts.successUrl,
      cancel_url: opts.cancelUrl,
      metadata: {
        booking_id: opts.bookingId,
        payment_type: opts.paymentType,
      },
    },
    {
      stripeAccount: opts.stripeAccountId,
    },
  );

  return session;
}

/**
 * Issue a refund for a payment.
 */
export async function createRefund(
  stripeAccountId: string,
  paymentIntentId: string,
  amountCents?: number, // undefined = full refund
) {
  const refund = await stripe.refunds.create(
    {
      payment_intent: paymentIntentId,
      ...(amountCents ? { amount: amountCents } : {}),
    },
    {
      stripeAccount: stripeAccountId,
    },
  );

  return refund;
}
