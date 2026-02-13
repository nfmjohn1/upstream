"use client";

import { useState } from "react";
import { CreditCard, Shield, ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { advanceStep } from "@/lib/actions/onboarding";

interface StepPaymentProps {
  onNext: () => void;
}

export function StepPayment({ onNext }: StepPaymentProps) {
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);

  async function handleContinue() {
    setLoading(true);
    await advanceStep(7);
    onNext();
  }

  async function handleConnect() {
    setConnecting(true);
    try {
      const res = await fetch("/api/stripe/connect", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        // Advance step before redirecting to Stripe
        await advanceStep(7);
        window.location.href = data.url;
        return;
      }
      alert(data.error ?? "Failed to start Stripe onboarding");
    } catch {
      alert("Network error. Please try again.");
    }
    setConnecting(false);
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary">
        Payment Processing
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Accept deposits and balance payments from your guests.
      </p>

      <Card padding="lg" className="mt-8">
        <div className="flex flex-col items-center py-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-aged-gold/10">
            <CreditCard
              className="h-7 w-7 text-aged-gold"
              strokeWidth={1.5}
            />
          </div>

          <h3 className="mt-5 font-display text-lg font-semibold text-text-primary">
            Stripe Connect
          </h3>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-text-secondary">
            Upstream uses Stripe to securely process payments. Connecting your
            Stripe account lets you accept deposits, collect balances, and issue
            refunds — all from your dashboard.
          </p>

          <div className="mt-6 flex items-center gap-2 text-xs text-river-rock">
            <Shield className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>PCI-compliant &middot; 256-bit encryption &middot; Instant payouts available</span>
          </div>

          <div className="mt-8 flex flex-col items-center gap-4">
            <Button
              size="lg"
              onClick={handleConnect}
              loading={connecting}
            >
              <ExternalLink className="mr-2 h-4 w-4" strokeWidth={1.5} />
              Connect Stripe Account
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleContinue}
              loading={loading}
            >
              Set Up Later
              <ArrowRight className="ml-2 h-4 w-4" strokeWidth={1.5} />
            </Button>
            <p className="text-xs text-text-secondary">
              You can connect Stripe anytime from Settings &rarr; Payments
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
