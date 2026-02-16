import { stripe } from "./server";
import { PLANS } from "./plans";
import type { SubscriptionTier } from "@/types/database";

/**
 * Create or retrieve a Stripe Customer for a lodge.
 * If the lodge already has a stripe_customer_id, return it.
 */
export async function getOrCreateCustomer(opts: {
  lodgeId: string;
  lodgeName: string;
  email: string;
  existingCustomerId: string | null;
}): Promise<string> {
  if (opts.existingCustomerId) {
    return opts.existingCustomerId;
  }

  const customer = await stripe.customers.create({
    name: opts.lodgeName,
    email: opts.email,
    metadata: { lodge_id: opts.lodgeId },
  });

  return customer.id;
}

/**
 * Create a Stripe Checkout Session in subscription mode.
 * Used when a lodge subscribes for the first time.
 */
export async function createSubscriptionCheckout(opts: {
  customerId: string;
  targetTier: SubscriptionTier;
  lodgeId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<string> {
  const plan = PLANS[opts.targetTier];

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: opts.customerId,
    line_items: [
      {
        price: plan.priceId,
        quantity: 1,
      },
    ],
    success_url: opts.successUrl,
    cancel_url: opts.cancelUrl,
    metadata: {
      lodge_id: opts.lodgeId,
      target_tier: opts.targetTier,
    },
    subscription_data: {
      metadata: {
        lodge_id: opts.lodgeId,
      },
    },
  });

  return session.url!;
}

/**
 * Create a Stripe Billing Portal session.
 * Allows the customer to manage payment methods, view invoices, cancel.
 */
export async function createBillingPortalSession(opts: {
  customerId: string;
  returnUrl: string;
}): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({
    customer: opts.customerId,
    return_url: opts.returnUrl,
  });

  return session.url;
}

/**
 * Update a subscription to a new plan (upgrade/downgrade).
 * Prorates automatically.
 */
export async function updateSubscription(
  subscriptionId: string,
  newTier: SubscriptionTier,
): Promise<void> {
  const plan = PLANS[newTier];

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const itemId = subscription.items.data[0]?.id;

  if (!itemId) {
    throw new Error("No subscription item found");
  }

  await stripe.subscriptions.update(subscriptionId, {
    items: [
      {
        id: itemId,
        price: plan.priceId,
      },
    ],
    proration_behavior: "create_prorations",
    metadata: {
      lodge_id: subscription.metadata.lodge_id,
    },
  });
}
