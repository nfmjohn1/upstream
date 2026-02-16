import type { SupabaseClient } from "@supabase/supabase-js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MealCounts {
  date: string;
  totalGuests: number;
  breakfast: number;
  lunch: number;
  dinner: number;
}

export interface GuestDietary {
  bookingId: string;
  guestName: string;
  roomName: string | null;
  dietary: string | null;
  allergies: string | null;
  checkIn: string;
  checkOut: string;
  partySize: number;
  packageIncludesMeals: boolean;
}

export interface ForecastDay {
  date: string;
  totalGuests: number;
  withRestrictions: number;
}

export interface KitchenData {
  mealCounts: MealCounts;
  guestDietary: GuestDietary[];
  weekForecast: ForecastDay[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

// ---------------------------------------------------------------------------
// Query functions
// ---------------------------------------------------------------------------

/**
 * Get all active bookings for a given date with guest dietary info.
 * "Active" means check_in <= date AND check_out > date, status confirmed or checked_in.
 */
async function getActiveBookingsForDate(
  supabase: SupabaseClient,
  lodgeId: string,
  date: string,
): Promise<GuestDietary[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(
      `id, check_in, check_out, party_size, status,
       guest:guests(name, dietary, allergies),
       room:rooms(name),
       package:packages(includes_meals)`,
    )
    .eq("lodge_id", lodgeId)
    .lte("check_in", date)
    .gt("check_out", date)
    .in("status", ["confirmed", "checked_in"])
    .order("check_in", { ascending: true });

  if (error) {
    console.error("getActiveBookingsForDate:", error.message);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    bookingId: row.id,
    guestName: row.guest?.name ?? "Unknown Guest",
    roomName: row.room?.name ?? null,
    dietary: row.guest?.dietary ?? null,
    allergies: row.guest?.allergies ?? null,
    checkIn: row.check_in,
    checkOut: row.check_out,
    partySize: row.party_size ?? 1,
    packageIncludesMeals: row.package?.includes_meals ?? false,
  }));
}

/**
 * Compute meal counts for a date.
 * - Breakfast: all in-house guests (stayed overnight → check_in < date, check_out >= date)
 *   Plus guests arriving that day who are checked in.
 * - Lunch: all guests in-house that day (check_in <= date, check_out > date)
 * - Dinner: all guests in-house that night (check_in <= date, check_out > date)
 *   i.e. NOT departing that day
 */
function computeMealCounts(
  guests: GuestDietary[],
  date: string,
): MealCounts {
  let breakfast = 0;
  let lunch = 0;
  let dinner = 0;

  for (const g of guests) {
    const ps = g.partySize;
    // Breakfast: guests who stayed overnight (arrived before today)
    // or arrived today (for same-day breakfast service)
    breakfast += ps;
    // Lunch: all in-house guests
    lunch += ps;
    // Dinner: guests NOT departing tomorrow (still here tonight)
    // Since check_out > date is already guaranteed by our query,
    // all these guests are here for dinner
    dinner += ps;
  }

  const totalGuests = guests.reduce((sum, g) => sum + g.partySize, 0);

  return { date, totalGuests, breakfast, lunch, dinner };
}

/**
 * Build a 7-day forecast of meal counts starting from the given date.
 */
async function getWeekForecast(
  supabase: SupabaseClient,
  lodgeId: string,
  startDate: Date,
): Promise<ForecastDay[]> {
  const start = toDateString(startDate);
  const end = toDateString(addDays(startDate, 6));

  // Fetch all bookings that overlap with the 7-day window
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "check_in, check_out, party_size, guest:guests(dietary, allergies)",
    )
    .eq("lodge_id", lodgeId)
    .lte("check_in", end)
    .gt("check_out", start)
    .in("status", ["confirmed", "checked_in"]);

  if (error) {
    console.error("getWeekForecast:", error.message);
    return [];
  }

  const bookings = data ?? [];
  const forecast: ForecastDay[] = [];

  for (let i = 0; i < 7; i++) {
    const d = toDateString(addDays(startDate, i));
    let totalGuests = 0;
    let withRestrictions = 0;

    for (const b of bookings) {
      if (b.check_in <= d && b.check_out > d) {
        const ps = (b as any).party_size ?? 1;
        totalGuests += ps;
        const guest = (b as any).guest;
        if (guest?.dietary || guest?.allergies) {
          withRestrictions += ps;
        }
      }
    }

    forecast.push({ date: d, totalGuests, withRestrictions });
  }

  return forecast;
}

// ---------------------------------------------------------------------------
// Orchestrator
// ---------------------------------------------------------------------------

export async function getKitchenData(
  supabase: SupabaseClient,
  lodgeId: string,
  date: string,
): Promise<KitchenData> {
  const dateObj = new Date(date + "T12:00:00");

  const [guestDietary, weekForecast] = await Promise.all([
    getActiveBookingsForDate(supabase, lodgeId, date),
    getWeekForecast(supabase, lodgeId, dateObj),
  ]);

  const mealCounts = computeMealCounts(guestDietary, date);

  return { mealCounts, guestDietary, weekForecast };
}
