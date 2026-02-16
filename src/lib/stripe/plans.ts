import type { SubscriptionTier } from "@/types/database";

export interface PlanConfig {
  tier: SubscriptionTier;
  name: string;
  priceId: string;
  monthlyPrice: number;
  txFeePercent: number;
  limits: {
    rooms: number; // -1 = unlimited
    guides: number; // -1 = unlimited
    users: number; // -1 = unlimited
  };
  features: string[];
}

export const PLANS: Record<SubscriptionTier, PlanConfig> = {
  starter: {
    tier: "starter",
    name: "Starter",
    priceId: process.env.STRIPE_PRICE_STARTER ?? "",
    monthlyPrice: 49,
    txFeePercent: 3,
    limits: { rooms: 2, guides: 5, users: 1 },
    features: [
      "Booking management",
      "Guest CRM",
      "Calendar view",
      "Payment processing",
      "Email notifications",
    ],
  },
  professional: {
    tier: "professional",
    name: "Professional",
    priceId: process.env.STRIPE_PRICE_PROFESSIONAL ?? "",
    monthlyPrice: 149,
    txFeePercent: 2,
    limits: { rooms: 15, guides: -1, users: 5 },
    features: [
      "Everything in Starter",
      "Guide scheduling",
      "Advanced reporting",
      "Guest portal",
      "Custom branding",
      "Priority support",
    ],
  },
  enterprise: {
    tier: "enterprise",
    name: "Enterprise",
    priceId: process.env.STRIPE_PRICE_ENTERPRISE ?? "",
    monthlyPrice: 299,
    txFeePercent: 1.5,
    limits: { rooms: -1, guides: -1, users: -1 },
    features: [
      "Everything in Professional",
      "Custom integrations",
      "Dedicated onboarding",
      "SLA guarantee",
      "Multi-lodge support",
      "API access",
    ],
  },
};

/** Get the plan config for a given tier */
export function getPlan(tier: SubscriptionTier): PlanConfig {
  return PLANS[tier];
}

/** Get the tier for a given Stripe price ID */
export function getTierByPriceId(priceId: string): SubscriptionTier | null {
  for (const [tier, plan] of Object.entries(PLANS)) {
    if (plan.priceId === priceId) return tier as SubscriptionTier;
  }
  return null;
}
