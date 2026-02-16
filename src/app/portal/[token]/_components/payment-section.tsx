"use client";

import { useState } from "react";
import { format } from "date-fns";
import { CreditCard, CheckCircle2, DollarSign } from "lucide-react";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { Button } from "@/components/ui/button";
import type { PortalBooking, PortalPayment } from "@/lib/queries/portal";

interface PaymentSectionProps {
  booking: PortalBooking;
  payments: PortalPayment[];
  hasStripe: boolean;
  token: string;
}

const statusColors: Record<string, string> = {
  completed: "text-success",
  pending: "text-warning",
  failed: "text-danger",
  refunded: "text-info",
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function PaymentSection({
  booking,
  payments,
  hasStripe,
  token,
}: PaymentSectionProps) {
  const [loading, setLoading] = useState<"deposit" | "balance" | null>(null);

  const handlePay = async (paymentType: "deposit" | "balance") => {
    setLoading(paymentType);

    try {
      const amount =
        paymentType === "deposit"
          ? booking.deposit_amount
          : booking.balance_due;

      const res = await fetch("/api/portal/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, amount, paymentType }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        console.error("No checkout URL returned");
        setLoading(null);
      }
    } catch {
      setLoading(null);
    }
  };

  const totalPaid = payments
    .filter((p) => p.status === "completed" && p.type !== "refund")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="mx-auto max-w-4xl px-6">
      <ScrollReveal>
        <p className="small-caps text-sm tracking-widest text-aged-gold">
          Payment
        </p>
        <h2 className="mt-4 font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Financial Summary
        </h2>
      </ScrollReveal>

      {/* Summary cards */}
      <ScrollReveal delay={100}>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-sm border border-river-rock/15 bg-white/50 p-5 text-center">
            <p className="small-caps text-xs tracking-widest text-text-secondary">
              Trip Total
            </p>
            <p className="mt-2 font-mono-upstream text-2xl font-bold text-text-primary">
              {formatCurrency(booking.total_amount)}
            </p>
          </div>
          <div className="rounded-sm border border-river-rock/15 bg-white/50 p-5 text-center">
            <p className="small-caps text-xs tracking-widest text-text-secondary">
              Amount Paid
            </p>
            <p className="mt-2 font-mono-upstream text-2xl font-bold text-success">
              {formatCurrency(totalPaid)}
            </p>
          </div>
          <div className="rounded-sm border border-river-rock/15 bg-white/50 p-5 text-center">
            <p className="small-caps text-xs tracking-widest text-text-secondary">
              Balance Due
            </p>
            <p className="mt-2 font-mono-upstream text-2xl font-bold text-text-primary">
              {formatCurrency(booking.balance_due)}
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* Payment history */}
      {payments.length > 0 && (
        <ScrollReveal delay={200}>
          <div className="mt-8">
            <p className="small-caps text-xs tracking-widest text-text-secondary">
              Payment History
            </p>
            <div className="mt-3 divide-y divide-river-rock/10 rounded-sm border border-river-rock/15 bg-white/50">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center gap-4 px-5 py-3"
                >
                  <DollarSign
                    className="h-4 w-4 shrink-0 text-river-rock"
                    strokeWidth={1.5}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-sm capitalize text-text-primary">
                      {payment.type}
                    </p>
                    <p className="font-mono-upstream text-xs text-text-secondary">
                      {format(new Date(payment.created_at), "MMM d, yyyy")}
                    </p>
                  </div>
                  <span
                    className={`small-caps text-xs tracking-wider ${statusColors[payment.status] ?? "text-text-secondary"}`}
                  >
                    {payment.status}
                  </span>
                  <span className="font-mono-upstream text-sm font-medium text-text-primary">
                    {formatCurrency(payment.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Pay buttons */}
      {booking.balance_due > 0 && hasStripe && (
        <ScrollReveal delay={300}>
          <div className="mt-8 flex flex-wrap gap-3">
            {/* Show deposit button if nothing has been paid yet */}
            {totalPaid === 0 && booking.deposit_amount > 0 && (
              <Button
                onClick={() => handlePay("deposit")}
                disabled={!!loading}
              >
                <CreditCard className="mr-2 h-4 w-4" strokeWidth={1.5} />
                {loading === "deposit"
                  ? "Redirecting..."
                  : `Pay Deposit — ${formatCurrency(booking.deposit_amount)}`}
              </Button>
            )}
            <Button
              onClick={() => handlePay("balance")}
              disabled={!!loading}
              variant={totalPaid === 0 ? "secondary" : "primary"}
            >
              <CreditCard className="mr-2 h-4 w-4" strokeWidth={1.5} />
              {loading === "balance"
                ? "Redirecting..."
                : `Pay Balance — ${formatCurrency(booking.balance_due)}`}
            </Button>
          </div>
        </ScrollReveal>
      )}

      {/* Paid in full */}
      {booking.balance_due <= 0 && (
        <ScrollReveal delay={200}>
          <div className="mt-8 flex items-center justify-center gap-2 rounded-sm border border-success/20 bg-success/5 px-6 py-4">
            <CheckCircle2
              className="h-5 w-5 text-success"
              strokeWidth={1.5}
            />
            <p className="font-body text-sm font-medium text-success">
              Paid in Full
            </p>
          </div>
        </ScrollReveal>
      )}
    </div>
  );
}
