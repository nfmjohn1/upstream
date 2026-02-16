import { createAdminClient } from "@/lib/supabase/server";
import { getLodgePricingData } from "@/lib/queries/pricing";
import type {
  SubscriptionTier,
  RoomType,
  PricingSnapshot,
} from "@/types/database";
import type { LodgePricingData } from "@/lib/queries/pricing";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WidgetLodge {
  id: string;
  name: string;
  slug: string;
  location: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  logo_url: string | null;
  accent_color: string | null;
  stripe_account_id: string | null;
  subscription_tier: SubscriptionTier;
}

export interface WidgetRoom {
  id: string;
  name: string;
  type: RoomType;
  capacity: number;
  rate: number;
  amenities: string[];
  description: string | null;
  photo_url: string | null;
}

export interface WidgetPackage {
  id: string;
  name: string;
  description: string | null;
  base_rate: number;
  nights: number;
  includes_rooms: boolean;
  includes_meals: boolean;
  includes_guides: boolean;
}

export interface WidgetAvailability {
  rooms: WidgetRoom[];
  packages: WidgetPackage[];
  pricingData: LodgePricingData;
}

// ---------------------------------------------------------------------------
// Queries (use admin client — no auth required)
// ---------------------------------------------------------------------------

export async function getLodgeBySlug(
  slug: string,
): Promise<WidgetLodge | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("lodges")
    .select(
      "id, name, slug, location, description, phone, email, website, logo_url, accent_color, stripe_account_id, subscription_tier",
    )
    .eq("slug", slug)
    .eq("onboarding_completed", true)
    .single();

  if (error || !data) return null;
  return data as WidgetLodge;
}

export async function getWidgetAvailability(
  lodgeId: string,
  checkIn: string,
  checkOut: string,
): Promise<WidgetAvailability> {
  const supabase = createAdminClient();

  // Fetch rooms, filter out those with conflicting bookings
  const [roomsResult, conflictsResult, packagesResult, pricingData] =
    await Promise.all([
      supabase
        .from("rooms")
        .select(
          "id, name, type, capacity, rate, amenities, description, photo_url",
        )
        .eq("lodge_id", lodgeId)
        .eq("status", "available")
        .order("sort_order", { ascending: true }),

      supabase
        .from("bookings")
        .select("room_id")
        .eq("lodge_id", lodgeId)
        .in("status", ["confirmed", "checked_in"])
        .not("room_id", "is", null)
        .lt("check_in", checkOut)
        .gt("check_out", checkIn),

      supabase
        .from("packages")
        .select(
          "id, name, description, base_rate, nights, includes_rooms, includes_meals, includes_guides",
        )
        .eq("lodge_id", lodgeId)
        .order("base_rate", { ascending: true }),

      getLodgePricingData(supabase, lodgeId),
    ]);

  const bookedRoomIds = new Set(
    (conflictsResult.data ?? []).map((b: any) => b.room_id),
  );

  const rooms: WidgetRoom[] = (roomsResult.data ?? [])
    .filter((r: any) => !bookedRoomIds.has(r.id))
    .map((r: any) => ({
      id: r.id,
      name: r.name,
      type: r.type as RoomType,
      capacity: r.capacity,
      rate: Number(r.rate),
      amenities: r.amenities ?? [],
      description: r.description,
      photo_url: r.photo_url,
    }));

  const packages: WidgetPackage[] = (packagesResult.data ?? []).map(
    (p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      base_rate: Number(p.base_rate),
      nights: p.nights,
      includes_rooms: p.includes_rooms,
      includes_meals: p.includes_meals,
      includes_guides: p.includes_guides,
    }),
  );

  return { rooms, packages, pricingData };
}
