"use client";

import { useState } from "react";
import type { WidgetBookingData } from "./widget-shell";

interface DetailsStepProps {
  booking: WidgetBookingData;
  onContinue: (
    guestName: string,
    guestEmail: string,
    guestPhone: string,
    partySize: number,
  ) => void;
  onBack: () => void;
  accent: string;
}

export function DetailsStep({
  booking,
  onContinue,
  onBack,
  accent,
}: DetailsStepProps) {
  const [name, setName] = useState(booking.guestName);
  const [email, setEmail] = useState(booking.guestEmail);
  const [phone, setPhone] = useState(booking.guestPhone);
  const [partySize, setPartySize] = useState(booking.partySize);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Name is required";
    if (!email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = "Invalid email address";
    if (partySize < 1) errs.partySize = "At least 1 guest";
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      onContinue(name.trim(), email.trim(), phone.trim(), partySize);
    }
  };

  const inputClass = (hasError: boolean) =>
    `font-body w-full rounded-[2px] border bg-parchment px-3 py-2.5 text-sm text-text-primary transition-colors hover:border-river-rock focus:outline-none focus:ring-1 ${
      hasError
        ? "border-danger focus:border-danger focus:ring-danger/30"
        : "border-river-rock/40 focus:border-aged-gold focus:ring-aged-gold/30"
    }`;

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-text-primary">
        Your Details
      </h2>
      <p className="mt-1 font-body text-sm text-text-secondary">
        Tell us who&apos;s coming so we can prepare for your arrival.
      </p>

      <div className="mt-6 space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="small-caps block text-sm font-medium text-text-secondary">
            Full Name <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Smith"
            className={inputClass(!!errors.name)}
          />
          {errors.name && (
            <p className="text-xs text-danger">{errors.name}</p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="small-caps block text-sm font-medium text-text-secondary">
            Email <span className="text-danger">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john@example.com"
            className={inputClass(!!errors.email)}
          />
          {errors.email && (
            <p className="text-xs text-danger">{errors.email}</p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <label className="small-caps block text-sm font-medium text-text-secondary">
            Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(555) 123-4567"
            className={inputClass(false)}
          />
        </div>

        {/* Party Size */}
        <div className="space-y-1.5">
          <label className="small-caps block text-sm font-medium text-text-secondary">
            Party Size <span className="text-danger">*</span>
          </label>
          <input
            type="number"
            value={partySize}
            onChange={(e) => setPartySize(Math.max(1, parseInt(e.target.value) || 1))}
            min={1}
            className={inputClass(!!errors.partySize)}
          />
          {errors.partySize && (
            <p className="text-xs text-danger">{errors.partySize}</p>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={onBack}
          className="small-caps font-display text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary"
        >
          &larr; Back
        </button>

        <button
          onClick={handleSubmit}
          className="small-caps inline-flex items-center rounded-[2px] px-6 py-3 font-display text-sm font-semibold tracking-wide transition-all duration-200"
          style={{
            backgroundColor: accent,
            color: "#1a1f16",
            border: `1px solid ${accent}`,
          }}
        >
          Review Booking
        </button>
      </div>
    </div>
  );
}
