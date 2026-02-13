"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DollarSign, RotateCcw, CreditCard, Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { recordPayment, issueRefund } from "@/lib/actions/payments";
import type { BookingPayment } from "@/lib/queries/bookings";

interface PaymentActionsProps {
  bookingId: string;
  balanceDue: number;
  depositAmount: number;
  payments: BookingPayment[];
  hasStripe: boolean;
}

export function PaymentActions({
  bookingId,
  balanceDue,
  depositAmount,
  payments,
  hasStripe,
}: PaymentActionsProps) {
  const router = useRouter();
  const [showCollect, setShowCollect] = useState(false);
  const [showRefund, setShowRefund] = useState(false);

  // Collect Payment state
  const [collectMethod, setCollectMethod] = useState<"stripe" | "manual">(
    hasStripe ? "stripe" : "manual",
  );
  const [collectType, setCollectType] = useState<"deposit" | "balance">(
    "deposit",
  );
  const [collectAmount, setCollectAmount] = useState("");
  const [collectLoading, setCollectLoading] = useState(false);
  const [collectError, setCollectError] = useState<string | null>(null);

  // Refund state
  const [refundPaymentId, setRefundPaymentId] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);

  const refundablePayments = payments.filter(
    (p) => p.status === "completed" && p.type !== "refund",
  );

  function openCollect() {
    setCollectError(null);
    setCollectAmount(
      collectType === "deposit"
        ? depositAmount.toString()
        : balanceDue.toString(),
    );
    setShowCollect(true);
  }

  async function handleCollect() {
    setCollectLoading(true);
    setCollectError(null);

    const amount = parseFloat(collectAmount);
    if (!amount || amount <= 0) {
      setCollectError("Enter a valid amount");
      setCollectLoading(false);
      return;
    }

    if (collectMethod === "stripe") {
      // Create Stripe Checkout session via API
      try {
        const res = await fetch("/api/stripe/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId,
            amount,
            paymentType: collectType,
          }),
        });
        const data = await res.json();
        if (data.url) {
          window.location.href = data.url;
          return;
        }
        setCollectError(data.error ?? "Failed to create checkout session");
      } catch {
        setCollectError("Network error. Please try again.");
      }
    } else {
      // Record manual payment
      const result = await recordPayment({
        booking_id: bookingId,
        amount,
        type: collectType,
      });
      if ("error" in result) {
        setCollectError(result.error);
      } else {
        setShowCollect(false);
        router.refresh();
      }
    }

    setCollectLoading(false);
  }

  function openRefund() {
    setRefundError(null);
    setRefundPaymentId(refundablePayments[0]?.id ?? "");
    setRefundAmount("");
    setShowRefund(true);
  }

  async function handleRefund() {
    setRefundLoading(true);
    setRefundError(null);

    if (!refundPaymentId) {
      setRefundError("Select a payment to refund");
      setRefundLoading(false);
      return;
    }

    const amount = refundAmount ? parseFloat(refundAmount) : undefined;

    const result = await issueRefund({
      paymentId: refundPaymentId,
      amount,
    });

    if ("error" in result) {
      setRefundError(result.error);
    } else {
      setShowRefund(false);
      router.refresh();
    }

    setRefundLoading(false);
  }

  const selectedRefundPayment = refundablePayments.find(
    (p) => p.id === refundPaymentId,
  );

  return (
    <>
      <div className="flex gap-2">
        {balanceDue > 0 && (
          <Button variant="primary" size="sm" onClick={openCollect}>
            <DollarSign className="mr-1.5 h-4 w-4" strokeWidth={1.5} />
            Collect Payment
          </Button>
        )}
        {refundablePayments.length > 0 && (
          <Button variant="outline" size="sm" onClick={openRefund}>
            <RotateCcw className="mr-1.5 h-4 w-4" strokeWidth={1.5} />
            Refund
          </Button>
        )}
      </div>

      {/* Collect Payment Modal */}
      <Modal
        open={showCollect}
        onClose={() => setShowCollect(false)}
        title="Collect Payment"
        size="sm"
      >
        <div className="space-y-5">
          {/* Payment method */}
          {hasStripe && (
            <div className="space-y-1.5">
              <span className="small-caps block text-sm font-medium text-text-secondary">
                Method
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCollectMethod("stripe")}
                  className={`flex flex-1 items-center gap-2 rounded-[2px] border p-3 text-sm transition-colors ${
                    collectMethod === "stripe"
                      ? "border-aged-gold bg-aged-gold/5 text-text-primary"
                      : "border-river-rock/20 text-text-secondary hover:border-river-rock/40"
                  }`}
                >
                  <CreditCard className="h-4 w-4" strokeWidth={1.5} />
                  Stripe
                </button>
                <button
                  type="button"
                  onClick={() => setCollectMethod("manual")}
                  className={`flex flex-1 items-center gap-2 rounded-[2px] border p-3 text-sm transition-colors ${
                    collectMethod === "manual"
                      ? "border-aged-gold bg-aged-gold/5 text-text-primary"
                      : "border-river-rock/20 text-text-secondary hover:border-river-rock/40"
                  }`}
                >
                  <Banknote className="h-4 w-4" strokeWidth={1.5} />
                  Manual
                </button>
              </div>
            </div>
          )}

          {/* Payment type */}
          <Select
            label="Payment Type"
            value={collectType}
            onChange={(e) => {
              const val = e.target.value as "deposit" | "balance";
              setCollectType(val);
              setCollectAmount(
                val === "deposit"
                  ? depositAmount.toString()
                  : balanceDue.toString(),
              );
            }}
            options={[
              { value: "deposit", label: "Deposit" },
              { value: "balance", label: "Balance Payment" },
            ]}
          />

          {/* Amount */}
          <Input
            label="Amount"
            type="number"
            step="0.01"
            min="0.01"
            value={collectAmount}
            onChange={(e) => setCollectAmount(e.target.value)}
            error={collectError ?? undefined}
          />

          <div className="text-xs text-text-secondary">
            Balance due:{" "}
            <span className="font-mono-upstream font-semibold">
              ${balanceDue.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShowCollect(false)}>
              Cancel
            </Button>
            <Button loading={collectLoading} onClick={handleCollect}>
              {collectMethod === "stripe"
                ? "Go to Checkout"
                : "Record Payment"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Refund Modal */}
      <Modal
        open={showRefund}
        onClose={() => setShowRefund(false)}
        title="Issue Refund"
        size="sm"
      >
        <div className="space-y-5">
          <Select
            label="Payment to Refund"
            value={refundPaymentId}
            onChange={(e) => setRefundPaymentId(e.target.value)}
            options={refundablePayments.map((p) => ({
              value: p.id,
              label: `${p.type} — $${p.amount.toLocaleString()} (${new Date(p.created_at).toLocaleDateString()})`,
            }))}
          />

          <Input
            label="Refund Amount"
            type="number"
            step="0.01"
            min="0.01"
            max={selectedRefundPayment?.amount ?? undefined}
            value={refundAmount}
            onChange={(e) => setRefundAmount(e.target.value)}
            hint={
              selectedRefundPayment
                ? `Leave blank for full refund ($${selectedRefundPayment.amount.toLocaleString()})`
                : undefined
            }
            error={refundError ?? undefined}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShowRefund(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={refundLoading}
              onClick={handleRefund}
            >
              Issue Refund
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
