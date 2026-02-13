"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SubscriptionTier } from "@/types/database";

interface BillingShellProps {
  lodgeName: string;
  currentTier: SubscriptionTier;
}

const TIERS: {
  id: SubscriptionTier;
  name: string;
  price: number;
  fee: string;
  features: string[];
  limits: string;
}[] = [
  {
    id: "starter",
    name: "Starter",
    price: 49,
    fee: "3%",
    limits: "2 rooms, 5 guides, 1 user",
    features: [
      "Booking management",
      "Guest CRM",
      "Calendar view",
      "Payment processing",
      "Email notifications",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    price: 149,
    fee: "2%",
    limits: "15 rooms, unlimited guides, 5 users",
    features: [
      "Everything in Starter",
      "Guide scheduling",
      "Advanced reporting",
      "Guest portal",
      "Custom branding",
      "Priority support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 299,
    fee: "1.5%",
    limits: "Unlimited everything",
    features: [
      "Everything in Professional",
      "Custom integrations",
      "Dedicated onboarding",
      "SLA guarantee",
      "Multi-lodge support",
      "API access",
    ],
  },
];

export function BillingShell({ lodgeName, currentTier }: BillingShellProps) {
  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Current Plan</CardTitle>
            <Badge variant="gold" className="capitalize">
              {currentTier}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">
                {lodgeName} is on the{" "}
                <span className="font-semibold capitalize text-text-primary">
                  {currentTier}
                </span>{" "}
                plan.
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Manage your subscription through the billing portal below.
              </p>
            </div>
            <Button variant="outline" size="sm" disabled>
              Manage Subscription
            </Button>
          </div>
          <p className="mt-3 text-xs text-river-rock">
            Stripe billing portal integration coming soon. Contact support to
            change plans.
          </p>
        </CardContent>
      </Card>

      {/* Plan Comparison */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {TIERS.map((tier) => {
          const isCurrent = tier.id === currentTier;
          return (
            <Card
              key={tier.id}
              className={
                isCurrent ? "border-aged-gold ring-1 ring-aged-gold" : ""
              }
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{tier.name}</CardTitle>
                  {isCurrent && (
                    <Badge variant="gold">Current</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <span className="font-mono-upstream text-3xl font-bold text-text-primary">
                      ${tier.price}
                    </span>
                    <span className="text-sm text-text-secondary">/month</span>
                  </div>

                  <div className="text-xs text-text-secondary">
                    <span className="font-mono-upstream font-semibold text-aged-gold">
                      {tier.fee}
                    </span>{" "}
                    transaction fee
                  </div>

                  <p className="small-caps text-xs text-text-secondary">
                    {tier.limits}
                  </p>

                  <div className="h-px bg-river-rock/10" />

                  <ul className="space-y-2">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-sm text-text-secondary"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-success"
                          strokeWidth={2}
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    {isCurrent ? (
                      <Button variant="outline" size="sm" disabled className="w-full">
                        Current Plan
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" disabled className="w-full">
                        {tier.price > TIERS.find((t) => t.id === currentTier)!.price
                          ? "Upgrade"
                          : "Downgrade"}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
