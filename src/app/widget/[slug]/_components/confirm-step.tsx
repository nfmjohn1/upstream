"use client";

import type { WidgetBookingData } from "./widget-shell";
import type { PricingSnapshot } from "@/types/database";

interface ConfirmStepProps {
  booking: WidgetBookingData;
  lodgeName: string;
  onConfirm: () => void;
  onBack: () => void;
  loading: boolean;
  accent: string;
}

export function ConfirmStep({
  booking,
  lodgeName,
  onConfirm,
  onBack,
  loading,
  accent,
}: ConfirmStepProps) {
  const selectedItem = booking.selectedRoom ?? booking.selectedPackage;
  const pricing: PricingSnapshot | null =
    selectedItem && "pricing" in selectedItem ? selectedItem.pricing : null;

  const totalAmount = pricing?.total ?? 0;
  const depositAmount = Math.round(totalAmount * 0.5 * 100) / 100;

  const nightCount = pricing?.nights.length ?? 0;

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

  const itemName = booking.selectedRoom
    ? booking.selectedRoom.name
    : booking.selectedPackage?.name ?? "—";

  const itemType = booking.selectedRoom ? "Room" : "Package";

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-text-primary">
        Review Your Booking
      </h2>
      <p className="mt-1 font-body text-sm text-text-secondary">
        Please confirm the details below before proceeding to payment.
      </p>

      {/* Summary card */}
      <div className="mt-6 rounded-[2px] border border-river-rock/20 bg-linen">
        {/* Dates & Selection */}
        <div className="border-b border-river-rock/20 p-4">
          <p className="small-caps text-[10px] font-medium text-text-secondary">
            {lodgeName}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="small-caps text-[10px] text-text-secondary">Check-in</p>
              <p className="font-body text-sm font-medium text-text-primary">
                {formatDate(booking.checkIn)}
              </p>
            </div>
            <div>
              <p className="small-caps text-[10px] text-text-secondary">Check-out</p>
              <p className="font-body text-sm font-medium text-text-primary">
                {formatDate(booking.checkOut)}
              </p>
            </div>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="small-caps text-[10px] text-text-secondary">{itemType}</p>
              <p className="font-body text-sm font-medium text-text-primary">
                {itemName}
              </p>
            </div>
            <div>
              <p className="small-caps text-[10px] text-text-secondary">Duration</p>
              <p className="font-body text-sm font-medium text-text-primary">
                {nightCount} night{nightCount !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>

        {/* Guest */}
        <div className="border-b border-river-rock/20 p-4">
          <p className="small-caps text-[10px] font-medium text-text-secondary">Guest</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="font-body text-sm text-text-primary">{booking.guestName}</p>
              <p className="text-xs text-text-secondary">{booking.guestEmail}</p>
              {booking.guestPhone && (
                <p className="text-xs text-text-secondary">{booking.guestPhone}</p>
              )}
            </div>
            <div>
              <p className="small-caps text-[10px] text-text-secondary">Party Size</p>
              <p className="font-body text-sm text-text-primary">
                {booking.partySize} guest{booking.partySize !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="p-4">
          <p className="small-caps text-[10px] font-medium text-text-secondary">
            Pricing
          </p>

          {pricing && (
            <div className="mt-2 space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">
                  {formatCurrency(pricing.base_rate_per_night)} &times;{" "}
                  {nightCount} night{nightCount !== 1 ? "s" : ""}
                </span>
                <span className="text-text-primary">
                  {formatCurrency(pricing.subtotal)}
                </span>
              </div>

              {pricing.early_bird_discount_amt > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-success">
                    Early-bird discount ({pricing.early_bird_discount_pct}%)
                  </span>
                  <span className="text-success">
                    &minus;{formatCurrency(pricing.early_bird_discount_amt)}
                  </span>
                </div>
              )}

              <div className="mt-2 flex justify-between border-t border-river-rock/20 pt-2 text-sm font-semibold">
                <span className="text-text-primary">Total</span>
                <span className="text-text-primary">
                  {formatCurrency(totalAmount)}
                </span>
              </div>

              <div className="flex justify-between text-sm" style={{ color: accent }}>
                <span className="font-medium">Deposit Due Now (50%)</span>
                <span className="font-semibold">
                  {formatCurrency(depositAmount)}
                </span>
              </div>

              <p className="mt-1 text-[10px] text-text-secondary">
                Remaining balance of {formatCurrency(totalAmount - depositAmount)} due
                before check-in.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={onBack}
          disabled={loading}
          className="small-caps font-display text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary disabled:opacity-50"
        >
          &larr; Back
        </button>

        <button
          onClick={onConfirm}
          disabled={loading}
          className="small-caps inline-flex items-center rounded-[2px] px-8 py-3 font-display text-sm font-semibold tracking-wide transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
          style={{
            backgroundColor: accent,
            color: "#1a1f16",
            border: `1px solid ${accent}`,
          }}
        >
          {loading ? (
            <>
              <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Processing...
            </>
          ) : (
            "Pay Deposit & Book"
          )}
        </button>
      </div>
    </div>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
