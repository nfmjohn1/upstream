"use client";

import { format, differenceInDays } from "date-fns";
import type { PortalData } from "@/lib/queries/portal";

interface PortalHeaderProps {
  data: PortalData;
}

export function PortalHeader({ data }: PortalHeaderProps) {
  const { booking, guest, lodge } = data;
  const checkIn = new Date(booking.check_in + "T00:00:00");
  const checkOut = new Date(booking.check_out + "T00:00:00");
  const nights = differenceInDays(checkOut, checkIn);

  return (
    <header className="relative overflow-hidden bg-midnight">
      {/* Dot pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #f5f0e8 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Gradient fade at bottom */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-parchment to-transparent" />

      <div className="relative mx-auto max-w-4xl px-6 pb-24 pt-16 sm:pb-32 sm:pt-24">
        {/* Lodge branding */}
        <div className="animate-landing-fade-in flex items-center justify-center gap-4">
          {lodge.logo_url ? (
            <img
              src={lodge.logo_url}
              alt={lodge.name}
              className="h-12 w-12 rounded-sm object-contain"
            />
          ) : null}
          <div className="text-center">
            <h2 className="display-caps text-sm tracking-[0.2em] text-aged-gold">
              {lodge.name}
            </h2>
            {lodge.location && (
              <p className="mt-1 font-body text-xs text-text-on-dark/50">
                {lodge.location}
              </p>
            )}
          </div>
        </div>

        {/* Decorative gold lines flanking "Your Trip" */}
        <div className="animate-landing-fade-in-delay-1 mt-10 flex items-center justify-center gap-4">
          <div className="animate-landing-line-grow h-px w-12 bg-aged-gold/40 sm:w-20" />
          <p className="small-caps text-xs tracking-[0.2em] text-aged-gold/70">
            Your Trip
          </p>
          <div className="animate-landing-line-grow h-px w-12 bg-aged-gold/40 sm:w-20" />
        </div>

        {/* Guest name */}
        <h1 className="animate-landing-fade-in-delay-2 mt-6 text-center font-display text-3xl font-bold text-text-on-dark sm:text-4xl lg:text-5xl">
          Welcome, {guest.name.split(" ")[0]}
        </h1>

        {/* Trip dates */}
        <div className="animate-landing-fade-in-delay-3 mt-6 flex flex-col items-center gap-1">
          <p className="font-mono-upstream text-lg text-aged-gold sm:text-xl">
            {format(checkIn, "MMM d")} — {format(checkOut, "MMM d, yyyy")}
          </p>
          <p className="font-body text-sm text-text-on-dark/50">
            {nights} {nights === 1 ? "night" : "nights"}
            {booking.party_size > 1
              ? ` · ${booking.party_size} guests`
              : ""}
          </p>
        </div>

        {/* Quick info pills */}
        <div className="animate-landing-fade-in-delay-4 mt-8 flex flex-wrap items-center justify-center gap-3">
          {booking.room_name && (
            <span className="rounded-sm border border-text-on-dark/15 px-3 py-1.5 font-body text-xs text-text-on-dark/70">
              {booking.room_name}
            </span>
          )}
          {booking.package_name && (
            <span className="rounded-sm border border-text-on-dark/15 px-3 py-1.5 font-body text-xs text-text-on-dark/70">
              {booking.package_name}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
