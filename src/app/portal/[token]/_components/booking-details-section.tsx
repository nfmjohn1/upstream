"use client";

import { format, differenceInDays } from "date-fns";
import { Calendar, Home, Package, Users } from "lucide-react";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import type { PortalBooking, PortalData } from "@/lib/queries/portal";

interface BookingDetailsSectionProps {
  booking: PortalBooking;
  lodge: PortalData["lodge"];
}

export function BookingDetailsSection({
  booking,
  lodge,
}: BookingDetailsSectionProps) {
  const checkIn = new Date(booking.check_in + "T00:00:00");
  const checkOut = new Date(booking.check_out + "T00:00:00");
  const nights = differenceInDays(checkOut, checkIn);

  const details = [
    {
      icon: Calendar,
      label: "Check-in",
      value: format(checkIn, "EEEE, MMMM d, yyyy"),
    },
    {
      icon: Calendar,
      label: "Check-out",
      value: format(checkOut, "EEEE, MMMM d, yyyy"),
    },
    ...(booking.room_name
      ? [
          {
            icon: Home,
            label: "Accommodation",
            value: booking.room_name,
            sub: booking.room_type
              ? booking.room_type.charAt(0).toUpperCase() +
                booking.room_type.slice(1)
              : undefined,
          },
        ]
      : []),
    ...(booking.package_name
      ? [
          {
            icon: Package,
            label: "Package",
            value: booking.package_name,
            sub: [
              booking.package_includes_rooms && "Lodging",
              booking.package_includes_meals && "Meals",
              booking.package_includes_guides && "Guided Trips",
            ]
              .filter(Boolean)
              .join(" · "),
          },
        ]
      : []),
    ...(booking.party_size > 1
      ? [
          {
            icon: Users,
            label: "Party Size",
            value: `${booking.party_size} guests`,
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-4xl px-6">
      <ScrollReveal>
        <p className="small-caps text-sm tracking-widest text-aged-gold">
          Trip Details
        </p>
        <h2 className="mt-4 font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Your Stay at {lodge.name}
        </h2>
      </ScrollReveal>

      <ScrollReveal delay={100}>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {details.map((item) => (
            <div
              key={item.label}
              className="flex gap-4 rounded-sm border border-river-rock/15 bg-white/50 p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-aged-gold/10">
                <item.icon
                  className="h-4.5 w-4.5 text-aged-gold"
                  strokeWidth={1.5}
                />
              </div>
              <div>
                <p className="small-caps text-xs tracking-widest text-text-secondary">
                  {item.label}
                </p>
                <p className="mt-1 font-body text-sm font-medium text-text-primary">
                  {item.value}
                </p>
                {"sub" in item && item.sub && (
                  <p className="mt-0.5 font-body text-xs text-text-secondary">
                    {item.sub}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* Duration highlight */}
      <ScrollReveal delay={200}>
        <div className="mt-8 text-center">
          <p className="font-mono-upstream text-3xl font-bold text-text-primary">
            {nights}
          </p>
          <p className="small-caps text-xs tracking-widest text-text-secondary">
            {nights === 1 ? "Night" : "Nights"} on the Water
          </p>
        </div>
      </ScrollReveal>
    </div>
  );
}
