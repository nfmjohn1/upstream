import { NextResponse } from "next/server";
import {
  getLodgeBySlug,
  getWidgetAvailability,
} from "@/lib/queries/widget";
import { calculatePricing } from "@/lib/utils/pricing";

/**
 * GET /api/widget/[slug]
 * Returns lodge info and, when checkIn/checkOut are provided,
 * available rooms + packages with dynamic pricing.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const lodge = await getLodgeBySlug(slug);

  if (!lodge) {
    return NextResponse.json(
      { error: "Lodge not found" },
      { status: 404 },
    );
  }

  if (!lodge.stripe_account_id) {
    return NextResponse.json(
      { error: "This lodge is not yet accepting online bookings" },
      { status: 400 },
    );
  }

  const { searchParams } = new URL(request.url);
  const checkIn = searchParams.get("checkIn");
  const checkOut = searchParams.get("checkOut");

  // If no dates, return lodge info only
  if (!checkIn || !checkOut) {
    return NextResponse.json({ lodge });
  }

  // Validate dates
  if (checkIn >= checkOut) {
    return NextResponse.json(
      { error: "Check-out must be after check-in" },
      { status: 400 },
    );
  }

  const today = new Date().toISOString().split("T")[0];
  if (checkIn < today) {
    return NextResponse.json(
      { error: "Check-in cannot be in the past" },
      { status: 400 },
    );
  }

  const { rooms, packages, pricingData } = await getWidgetAvailability(
    lodge.id,
    checkIn,
    checkOut,
  );

  const earlyBirdRule =
    pricingData.pricingRules.find(
      (r) => r.type === "early_bird" && r.active,
    ) ?? null;

  // Price each room
  const pricedRooms = rooms.map((room) => {
    const snapshot = calculatePricing({
      baseRatePerNight: room.rate,
      baseRateSource: "room",
      checkIn,
      checkOut,
      bookingCreatedDate: today,
      seasonalRates: pricingData.seasonalRates.filter(
        (s) => s.applies_to === "room",
      ),
      dayOfWeekRates: pricingData.dayOfWeekRates.filter(
        (d) => d.applies_to === "room",
      ),
      earlyBirdRule,
      returningGuestRule: null, // new guest — no returning discount
      guestTripCount: 0,
    });
    return { ...room, pricing: snapshot };
  });

  // Price each package
  const pricedPackages = packages.map((pkg) => {
    const snapshot = calculatePricing({
      baseRatePerNight: pkg.base_rate,
      baseRateSource: "package",
      checkIn,
      checkOut,
      bookingCreatedDate: today,
      seasonalRates: pricingData.seasonalRates.filter(
        (s) => s.applies_to === "package",
      ),
      dayOfWeekRates: pricingData.dayOfWeekRates.filter(
        (d) => d.applies_to === "package",
      ),
      earlyBirdRule,
      returningGuestRule: null,
      guestTripCount: 0,
    });
    return { ...pkg, pricing: snapshot };
  });

  return NextResponse.json({
    lodge,
    rooms: pricedRooms,
    packages: pricedPackages,
  });
}
