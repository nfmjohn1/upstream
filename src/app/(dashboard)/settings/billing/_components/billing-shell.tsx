"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BillingInfo } from "@/lib/queries/billing";
import type { SubscriptionTier } from "@/types/database";

interface BillingShellProps {
  billing: BillingInfo;
  isOwner: boolean;
  successMessage?: string;
  canceledMessage?: string;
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

const STATUS_BADGE_VARIANT: Record<
  string,
  "success" | "warning" | "danger" | "info" | "default" | "gold"
> = {
  active: "success",
  trialing: "info",
  past_due: "warning",
  canceled: "danger",
  incomplete: "warning",
  incomplete_expired: "danger",
  unpaid: "danger",
  paused: "default",
};

export function BillingShell({
  billing,
  isOwner,
  successMessage,
  canceledMessage,
}: BillingShellProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(!!successMessage);
  const [showCanceled, setShowCanceled] = useState(!!canceledMessage);
  const [error, setError] = useState<string | null>(null);

  async function handleManageSubscription() {
    setLoading("manage");
    setError(null);
    try {
      const res = await fetch("/api/stripe/billing-portal", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else if (data.error) {
        setError(data.error);
      }
    } catch {
      setError("Failed to open billing portal. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  async function handleChangePlan(targetTier: SubscriptionTier) {
    setLoading(targetTier);
    setError(null);
    try {
      const res = await fetch("/api/stripe/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetTier }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else if (data.updated) {
        router.refresh();
      } else if (data.error) {
        setError(data.error);
      }
    } catch {
      setError("Failed to update plan. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  const renewalDate = billing.subscriptionPeriodEnd
    ? new Date(billing.subscriptionPeriodEnd).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const currentTierPrice = TIERS.find(
    (t) => t.id === billing.subscriptionTier,
  )!.price;

  return (
    <div className="space-y-6">
      {/* Success banner */}
      {showSuccess && successMessage && (
        <div className="flex items-center justify-between rounded-[2px] border border-success/30 bg-success/10 p-4 text-sm text-success">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            {successMessage}
          </div>
          <button onClick={() => setShowSuccess(false)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Canceled banner */}
      {showCanceled && canceledMessage && (
        <div className="flex items-center justify-between rounded-[2px] border border-river-rock/30 bg-linen p-4 text-sm text-text-secondary">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            {canceledMessage}
          </div>
          <button onClick={() => setShowCanceled(false)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Past due warning */}
      {billing.subscriptionStatus === "past_due" && (
        <div className="flex items-center gap-2 rounded-[2px] border border-warning/30 bg-warning/10 p-4 text-sm text-copper">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          Your payment is past due. Please update your payment method to avoid
          service interruption.
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="flex items-center justify-between rounded-[2px] border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
          <span>{error}</span>
          <button onClick={() => setError(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Current Plan</CardTitle>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  STATUS_BADGE_VARIANT[billing.subscriptionStatus] ?? "default"
                }
              >
                {billing.subscriptionStatus.replace("_", " ")}
              </Badge>
              <Badge variant="gold" className="capitalize">
                {billing.subscriptionTier}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">
                {billing.lodgeName} is on the{" "}
                <span className="font-semibold capitalize text-text-primary">
                  {billing.subscriptionTier}
                </span>{" "}
                plan.
              </p>
              {renewalDate && (
                <p className="mt-1 text-xs text-text-secondary">
                  {billing.subscriptionStatus === "canceled"
                    ? `Access until ${renewalDate}`
                    : `Renews on ${renewalDate}`}
                </p>
              )}
              {!billing.stripeSubscriptionId && (
                <p className="mt-1 text-xs text-river-rock">
                  No active subscription. Choose a plan below to get started.
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={
                !billing.stripeCustomerId || !isOwner || loading === "manage"
              }
              loading={loading === "manage"}
              onClick={handleManageSubscription}
            >
              <CreditCard className="mr-1.5 h-3.5 w-3.5" />
              Manage Subscription
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Plan Comparison */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {TIERS.map((tier) => {
          const isCurrent = tier.id === billing.subscriptionTier;
          const isUpgrade = tier.price > currentTierPrice;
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
                  {isCurrent && <Badge variant="gold">Current</Badge>}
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
                      <Button
                        variant="outline"
                        size="sm"
                        disabled
                        className="w-full"
                      >
                        Current Plan
                      </Button>
                    ) : (
                      <Button
                        variant={isUpgrade ? "primary" : "outline"}
                        size="sm"
                        className="w-full"
                        disabled={!isOwner || loading === tier.id}
                        loading={loading === tier.id}
                        onClick={() => handleChangePlan(tier.id)}
                      >
                        {isUpgrade ? "Upgrade" : "Downgrade"}
                        {isUpgrade && (
                          <ExternalLink className="ml-1.5 h-3 w-3" />
                        )}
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
