"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CreditCard,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Shield,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { LodgePaymentSettings } from "@/lib/queries/settings";
import { PLATFORM_FEE_PERCENT } from "./fee-config";

interface PaymentsShellProps {
  settings: LodgePaymentSettings;
}

export function PaymentsShell({ settings }: PaymentsShellProps) {
  const [connecting, setConnecting] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const searchParams = useSearchParams();

  const success = searchParams.get("success");
  const error = searchParams.get("error");

  const isConnected = !!settings.stripeAccountId;
  const feePercent =
    PLATFORM_FEE_PERCENT[settings.subscriptionTier] ?? 3;

  async function handleConnect() {
    setConnecting(true);
    try {
      const res = await fetch("/api/stripe/connect", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error ?? "Failed to start Stripe onboarding");
        setConnecting(false);
      }
    } catch {
      alert("Network error. Please try again.");
      setConnecting(false);
    }
  }

  async function handleOpenDashboard() {
    setDashboardLoading(true);
    try {
      // For Express accounts, create a login link
      const res = await fetch("/api/stripe/connect/dashboard", {
        method: "POST",
      });
      const data = await res.json();
      if (data.url) {
        window.open(data.url, "_blank");
      }
    } catch {
      // fallback — just go to Stripe
      window.open("https://dashboard.stripe.com", "_blank");
    }
    setDashboardLoading(false);
  }

  return (
    <div className="space-y-6">
      {/* Success / Error banners */}
      {success === "connected" && (
        <div className="flex items-center gap-3 rounded-[2px] border border-success/30 bg-success/5 px-4 py-3">
          <CheckCircle2
            className="h-5 w-5 text-success"
            strokeWidth={1.5}
          />
          <p className="text-sm text-success">
            Stripe account connected successfully. You can now accept payments.
          </p>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 rounded-[2px] border border-danger/30 bg-danger/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />
          <p className="text-sm text-danger">
            {error === "incomplete"
              ? "Stripe onboarding was not completed. Please try again."
              : error === "no_account"
                ? "No Stripe account found. Please connect your account."
                : "An error occurred with Stripe setup."}
          </p>
        </div>
      )}

      {/* Stripe Connect Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Stripe Connect</CardTitle>
            <Badge variant={isConnected ? "success" : "warning"}>
              {isConnected ? "Connected" : "Not Connected"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {isConnected ? (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-[2px] bg-success/10">
                  <CheckCircle2
                    className="h-5 w-5 text-success"
                    strokeWidth={1.5}
                  />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-text-primary">
                    Your Stripe account is connected
                  </p>
                  <p className="mt-1 text-sm text-text-secondary">
                    Account ID:{" "}
                    <span className="font-mono-upstream">
                      {settings.stripeAccountId}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleOpenDashboard}
                  disabled={dashboardLoading}
                >
                  {dashboardLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <ExternalLink className="mr-2 h-4 w-4" strokeWidth={1.5} />
                  )}
                  Stripe Dashboard
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleConnect}
                  disabled={connecting}
                >
                  {connecting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Update Account
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-aged-gold/10">
                <CreditCard
                  className="h-7 w-7 text-aged-gold"
                  strokeWidth={1.5}
                />
              </div>

              <h3 className="mt-5 font-display text-lg font-semibold text-text-primary">
                Connect Stripe to Accept Payments
              </h3>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-text-secondary">
                Link your Stripe account to accept deposits, collect balance
                payments, and issue refunds directly from booking folios.
              </p>

              <div className="mt-4 flex items-center gap-2 text-xs text-river-rock">
                <Shield className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>
                  PCI-compliant &middot; 256-bit encryption &middot; Instant
                  payouts available
                </span>
              </div>

              <Button
                className="mt-6"
                size="lg"
                onClick={handleConnect}
                loading={connecting}
              >
                <CreditCard className="mr-2 h-4 w-4" strokeWidth={1.5} />
                Connect Stripe Account
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Platform Fees Card */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Fees</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              Upstream charges a small platform fee on each transaction processed
              through your connected Stripe account. The fee is based on your
              subscription tier.
            </p>

            <div className="grid grid-cols-3 gap-4">
              {(["starter", "professional", "enterprise"] as const).map(
                (tier) => {
                  const isCurrentTier = settings.subscriptionTier === tier;
                  return (
                    <div
                      key={tier}
                      className={`rounded-[2px] border p-4 text-center ${
                        isCurrentTier
                          ? "border-aged-gold bg-aged-gold/5"
                          : "border-river-rock/20"
                      }`}
                    >
                      <span className="small-caps text-xs text-text-secondary">
                        {tier}
                      </span>
                      <p className="mt-1 font-mono-upstream text-xl font-semibold text-text-primary">
                        {PLATFORM_FEE_PERCENT[tier]}%
                      </p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        per transaction
                      </p>
                      {isCurrentTier && (
                        <Badge variant="gold" className="mt-2">
                          Current Plan
                        </Badge>
                      )}
                    </div>
                  );
                },
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Methods Info */}
      <Card>
        <CardHeader>
          <CardTitle>Accepted Payment Methods</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Credit Cards", desc: "Visa, Mastercard, Amex" },
              { label: "Debit Cards", desc: "All major debit cards" },
              { label: "ACH Transfers", desc: "US bank accounts" },
              { label: "Manual", desc: "Cash, check, wire" },
            ].map((method) => (
              <div
                key={method.label}
                className="rounded-[2px] border border-river-rock/20 p-3 text-center"
              >
                <p className="small-caps text-xs font-medium text-text-primary">
                  {method.label}
                </p>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {method.desc}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
