"use client";

import { useState, useEffect, useCallback } from "react";
import type { WidgetLodge, WidgetRoom, WidgetPackage } from "@/lib/queries/widget";
import type { PricingSnapshot } from "@/types/database";
import { DateStep } from "./date-step";
import { SelectStep } from "./select-step";
import { DetailsStep } from "./details-step";
import { ConfirmStep } from "./confirm-step";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PricedRoom extends WidgetRoom {
  pricing: PricingSnapshot;
}

export interface PricedPackage extends WidgetPackage {
  pricing: PricingSnapshot;
}

export type WidgetStep = "dates" | "select" | "details" | "confirm";

export interface WidgetBookingData {
  checkIn: string;
  checkOut: string;
  selectedRoom: PricedRoom | null;
  selectedPackage: PricedPackage | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: number;
}

interface WidgetShellProps {
  lodge: WidgetLodge;
  slug: string;
  bookingId?: string;
  paymentStatus?: string;
}

// ---------------------------------------------------------------------------
// Steps config
// ---------------------------------------------------------------------------

const STEPS: { key: WidgetStep; label: string }[] = [
  { key: "dates", label: "Dates" },
  { key: "select", label: "Select" },
  { key: "details", label: "Details" },
  { key: "confirm", label: "Confirm" },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function WidgetShell({
  lodge,
  slug,
  bookingId,
  paymentStatus,
}: WidgetShellProps) {
  const [step, setStep] = useState<WidgetStep>("dates");
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState<PricedRoom[]>([]);
  const [packages, setPackages] = useState<PricedPackage[]>([]);

  const [booking, setBooking] = useState<WidgetBookingData>({
    checkIn: "",
    checkOut: "",
    selectedRoom: null,
    selectedPackage: null,
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    partySize: 1,
  });

  // Accent color CSS variable
  const accent = lodge.accent_color ?? "#c4a265";

  // Notify parent iframe of height changes for auto-resize
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      window.parent.postMessage(
        {
          type: "upstream-widget-resize",
          height: document.body.scrollHeight,
        },
        "*",
      );
    });
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  // If returning from Stripe, show result
  if (paymentStatus === "success" && bookingId) {
    return (
      <WidgetLayout lodge={lodge} accent={accent}>
        <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
            <svg
              className="h-8 w-8 text-success"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-semibold text-text-primary">
            Booking Confirmed!
          </h2>
          <p className="mt-2 max-w-md font-body text-text-secondary">
            Your deposit has been received and your booking is confirmed.
            You&apos;ll receive a confirmation email shortly with all the details.
          </p>
          <p className="mt-4 font-mono text-xs text-river-rock">
            Ref: {bookingId.slice(0, 8).toUpperCase()}
          </p>
        </div>
      </WidgetLayout>
    );
  }

  if (paymentStatus === "cancelled" && bookingId) {
    return (
      <WidgetLayout lodge={lodge} accent={accent}>
        <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-warning/10">
            <svg
              className="h-8 w-8 text-copper"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-semibold text-text-primary">
            Payment Not Completed
          </h2>
          <p className="mt-2 max-w-md font-body text-text-secondary">
            Your payment was not completed. Your booking has been saved as a
            pending inquiry. You can try again or contact us directly.
          </p>
          <button
            onClick={() => {
              window.location.href = `/widget/${slug}`;
            }}
            className="small-caps mt-6 rounded-[2px] px-6 py-2.5 text-sm font-semibold transition-colors"
            style={{ backgroundColor: accent, color: "#1a1f16" }}
          >
            Start Over
          </button>
        </div>
      </WidgetLayout>
    );
  }

  // Fetch availability when dates are picked
  const handleDatesSelected = async (checkIn: string, checkOut: string) => {
    setBooking((prev) => ({
      ...prev,
      checkIn,
      checkOut,
      selectedRoom: null,
      selectedPackage: null,
    }));
    setLoading(true);

    try {
      const res = await fetch(
        `/api/widget/${slug}?checkIn=${checkIn}&checkOut=${checkOut}`,
      );
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setRooms(data.rooms ?? []);
      setPackages(data.packages ?? []);
      setStep("select");
    } catch (err: any) {
      alert(err.message || "Failed to check availability");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectionDone = (
    room: PricedRoom | null,
    pkg: PricedPackage | null,
  ) => {
    setBooking((prev) => ({
      ...prev,
      selectedRoom: room,
      selectedPackage: pkg,
      partySize: room ? room.capacity : prev.partySize,
    }));
    setStep("details");
  };

  const handleDetailsDone = (
    guestName: string,
    guestEmail: string,
    guestPhone: string,
    partySize: number,
  ) => {
    setBooking((prev) => ({
      ...prev,
      guestName,
      guestEmail,
      guestPhone,
      partySize,
    }));
    setStep("confirm");
  };

  const handleBook = async () => {
    const selectedItem = booking.selectedRoom ?? booking.selectedPackage;
    if (!selectedItem) return;

    const pricing = "pricing" in selectedItem ? selectedItem.pricing : null;
    const totalAmount = pricing?.total ?? 0;
    const depositAmount = Math.round(totalAmount * 0.5 * 100) / 100; // 50% deposit

    setLoading(true);
    try {
      const res = await fetch(`/api/widget/${slug}/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
          roomId: booking.selectedRoom?.id ?? null,
          packageId: booking.selectedPackage?.id ?? null,
          partySize: booking.partySize,
          guestName: booking.guestName,
          guestEmail: booking.guestEmail,
          guestPhone: booking.guestPhone || undefined,
          totalAmount,
          depositAmount,
          pricingSnapshot: pricing,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Redirect to Stripe Checkout
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err: any) {
      alert(err.message || "Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = STEPS.findIndex((s) => s.key === step);

  return (
    <WidgetLayout lodge={lodge} accent={accent}>
      {/* Progress bar */}
      <div className="mb-8 flex items-center gap-1">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex flex-1 flex-col items-center gap-1.5">
            <div
              className="h-1 w-full rounded-full transition-colors duration-300"
              style={{
                backgroundColor:
                  i <= currentStepIndex ? accent : "rgba(139,133,120,0.2)",
              }}
            />
            <span
              className="small-caps text-[10px] font-medium"
              style={{
                color: i <= currentStepIndex ? accent : "#8b8578",
              }}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Step content */}
      {step === "dates" && (
        <DateStep
          checkIn={booking.checkIn}
          checkOut={booking.checkOut}
          onContinue={handleDatesSelected}
          loading={loading}
          accent={accent}
        />
      )}

      {step === "select" && (
        <SelectStep
          rooms={rooms}
          packages={packages}
          checkIn={booking.checkIn}
          checkOut={booking.checkOut}
          onSelect={handleSelectionDone}
          onBack={() => setStep("dates")}
          accent={accent}
        />
      )}

      {step === "details" && (
        <DetailsStep
          booking={booking}
          onContinue={handleDetailsDone}
          onBack={() => setStep("select")}
          accent={accent}
        />
      )}

      {step === "confirm" && (
        <ConfirmStep
          booking={booking}
          lodgeName={lodge.name}
          onConfirm={handleBook}
          onBack={() => setStep("details")}
          loading={loading}
          accent={accent}
        />
      )}
    </WidgetLayout>
  );
}

// ---------------------------------------------------------------------------
// Layout wrapper
// ---------------------------------------------------------------------------

function WidgetLayout({
  lodge,
  accent,
  children,
}: {
  lodge: WidgetLodge;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-parchment">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3 border-b border-river-rock/20 pb-6">
          {lodge.logo_url && (
            <img
              src={lodge.logo_url}
              alt={lodge.name}
              className="h-10 w-10 rounded-[2px] object-cover"
            />
          )}
          <div>
            <h1 className="font-display text-xl font-semibold text-text-primary">
              {lodge.name}
            </h1>
            {lodge.location && (
              <p className="text-xs text-text-secondary">{lodge.location}</p>
            )}
          </div>
        </div>

        {children}

        {/* Footer */}
        <div className="mt-12 border-t border-river-rock/20 pt-4 text-center">
          <p className="text-[10px] text-river-rock">
            Powered by{" "}
            <span className="font-display font-semibold" style={{ color: accent }}>
              Upstream
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
