"use client";

import { useState } from "react";

interface DateStepProps {
  checkIn: string;
  checkOut: string;
  onContinue: (checkIn: string, checkOut: string) => void;
  loading: boolean;
  accent: string;
}

export function DateStep({
  checkIn: initialCheckIn,
  checkOut: initialCheckOut,
  onContinue,
  loading,
  accent,
}: DateStepProps) {
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);

  // Min date = tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  // Min checkout = day after check-in
  const minCheckOut = checkIn
    ? (() => {
        const d = new Date(checkIn + "T12:00:00");
        d.setDate(d.getDate() + 1);
        return d.toISOString().split("T")[0];
      })()
    : minDate;

  const nightCount =
    checkIn && checkOut
      ? Math.round(
          (new Date(checkOut + "T12:00:00").getTime() -
            new Date(checkIn + "T12:00:00").getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : 0;

  const canContinue = checkIn && checkOut && checkOut > checkIn;

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-text-primary">
        When would you like to visit?
      </h2>
      <p className="mt-1 font-body text-sm text-text-secondary">
        Select your check-in and check-out dates to see availability.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="small-caps block text-sm font-medium text-text-secondary">
            Check-in
          </label>
          <input
            type="date"
            value={checkIn}
            min={minDate}
            onChange={(e) => {
              setCheckIn(e.target.value);
              // Reset check-out if it's before new check-in
              if (checkOut && e.target.value >= checkOut) {
                setCheckOut("");
              }
            }}
            className="font-body w-full rounded-[2px] border border-river-rock/40 bg-parchment px-3 py-2.5 text-sm text-text-primary transition-colors hover:border-river-rock focus:border-aged-gold focus:outline-none focus:ring-1 focus:ring-aged-gold/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="small-caps block text-sm font-medium text-text-secondary">
            Check-out
          </label>
          <input
            type="date"
            value={checkOut}
            min={minCheckOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="font-body w-full rounded-[2px] border border-river-rock/40 bg-parchment px-3 py-2.5 text-sm text-text-primary transition-colors hover:border-river-rock focus:border-aged-gold focus:outline-none focus:ring-1 focus:ring-aged-gold/30"
          />
        </div>
      </div>

      {nightCount > 0 && (
        <p className="mt-3 text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">{nightCount}</span>{" "}
          night{nightCount !== 1 ? "s" : ""}
        </p>
      )}

      <div className="mt-8">
        <button
          onClick={() => canContinue && onContinue(checkIn, checkOut)}
          disabled={!canContinue || loading}
          className="small-caps inline-flex w-full items-center justify-center rounded-[2px] px-6 py-3 text-sm font-display font-semibold tracking-wide transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          style={{
            backgroundColor: canContinue && !loading ? accent : undefined,
            color: canContinue && !loading ? "#1a1f16" : undefined,
            border: `1px solid ${canContinue && !loading ? accent : "rgba(139,133,120,0.4)"}`,
          }}
        >
          {loading ? (
            <>
              <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Checking Availability...
            </>
          ) : (
            "Check Availability"
          )}
        </button>
      </div>
    </div>
  );
}
