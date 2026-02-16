import type {
  SeasonalRate,
  DayOfWeekRate,
  PricingRule,
  PricingSnapshot,
  PricingNightDetail,
} from "@/types/database";

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------

export interface PricingInput {
  baseRatePerNight: number;
  baseRateSource: "room" | "package";
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  bookingCreatedDate: string; // YYYY-MM-DD (today for new bookings)
  seasonalRates: SeasonalRate[];
  dayOfWeekRates: DayOfWeekRate[];
  earlyBirdRule: PricingRule | null;
  returningGuestRule: PricingRule | null;
  guestTripCount: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Enumerate dates from checkIn (inclusive) to checkOut (exclusive). */
function enumerateNights(checkIn: string, checkOut: string): string[] {
  const dates: string[] = [];
  const current = new Date(checkIn + "T12:00:00");
  const end = new Date(checkOut + "T12:00:00");
  while (current < end) {
    dates.push(current.toISOString().split("T")[0]);
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

/** Days between two YYYY-MM-DD strings. */
function daysBetween(a: string, b: string): number {
  const da = new Date(a + "T12:00:00");
  const db = new Date(b + "T12:00:00");
  return Math.round((db.getTime() - da.getTime()) / (1000 * 60 * 60 * 24));
}

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------

export function calculatePricing(input: PricingInput): PricingSnapshot {
  const {
    baseRatePerNight,
    baseRateSource,
    checkIn,
    checkOut,
    bookingCreatedDate,
    seasonalRates,
    dayOfWeekRates,
    earlyBirdRule,
    returningGuestRule,
    guestTripCount,
  } = input;

  const nightDates = enumerateNights(checkIn, checkOut);

  // Build per-night breakdown
  const nights: PricingNightDetail[] = nightDates.map((date) => {
    const d = new Date(date + "T12:00:00");

    // Seasonal multiplier — highest matching wins
    let seasonalMultiplier = 1;
    let seasonalName: string | null = null;
    for (const sr of seasonalRates) {
      if (date >= sr.start_date && date <= sr.end_date) {
        if (sr.multiplier > seasonalMultiplier) {
          seasonalMultiplier = sr.multiplier;
          seasonalName = sr.name;
        }
      }
    }

    // Day-of-week multiplier
    const dow = d.getDay(); // 0=Sun, 6=Sat
    const dowRate = dayOfWeekRates.find((r) => r.day_of_week === dow);
    const dowMultiplier = dowRate?.multiplier ?? 1;

    const nightTotal = round2(baseRatePerNight * seasonalMultiplier * dowMultiplier);

    return {
      date,
      base: baseRatePerNight,
      seasonal_name: seasonalName,
      seasonal_multiplier: seasonalMultiplier,
      dow_multiplier: dowMultiplier,
      night_total: nightTotal,
    };
  });

  const subtotal = round2(nights.reduce((sum, n) => sum + n.night_total, 0));

  // Early-bird discount
  let earlyBirdPct = 0;
  let earlyBirdAmt = 0;
  if (earlyBirdRule?.active && earlyBirdRule.min_days_advance != null) {
    const daysAdvance = daysBetween(bookingCreatedDate, checkIn);
    if (daysAdvance >= earlyBirdRule.min_days_advance) {
      earlyBirdPct = earlyBirdRule.discount_percent;
      earlyBirdAmt = round2(subtotal * (earlyBirdPct / 100));
    }
  }

  // Returning-guest discount (applied to subtotal minus early-bird)
  let returningPct = 0;
  let returningAmt = 0;
  if (returningGuestRule?.active && returningGuestRule.min_past_trips != null) {
    if (guestTripCount >= returningGuestRule.min_past_trips) {
      returningPct = returningGuestRule.discount_percent;
      returningAmt = round2((subtotal - earlyBirdAmt) * (returningPct / 100));
    }
  }

  const total = round2(Math.max(0, subtotal - earlyBirdAmt - returningAmt));

  return {
    base_rate_per_night: baseRatePerNight,
    base_rate_source: baseRateSource,
    nights,
    subtotal,
    early_bird_discount_pct: earlyBirdPct,
    early_bird_discount_amt: earlyBirdAmt,
    returning_guest_discount_pct: returningPct,
    returning_guest_discount_amt: returningAmt,
    total,
    calculated_at: new Date().toISOString(),
  };
}
