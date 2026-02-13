import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not set");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-01-28.clover",
  typescript: true,
});

/** Platform fee percentage by subscription tier */
export const PLATFORM_FEE_PERCENT: Record<string, number> = {
  starter: 3,
  professional: 2,
  enterprise: 1.5,
};
