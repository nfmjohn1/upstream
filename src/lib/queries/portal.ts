import { createAdminClient } from "@/lib/supabase/server";
import type {
  BookingStatus,
  PaymentType,
  PaymentStatus,
  Guest,
  Lodge,
  GuestDocument,
} from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PortalGuideInfo {
  id: string;
  name: string;
  bio: string | null;
  photo_url: string | null;
  specialties: string[];
}

export interface PortalGuideAssignment {
  id: string;
  guide_id: string;
  guide_name: string;
  date: string;
  water_name: string | null;
  boat_name: string | null;
  trip_type_name: string | null;
}

export interface PortalPayment {
  id: string;
  amount: number;
  type: PaymentType;
  status: PaymentStatus;
  created_at: string;
}

export interface PortalBooking {
  id: string;
  lodge_id: string;
  guest_id: string;
  status: BookingStatus;
  check_in: string;
  check_out: string;
  room_name: string | null;
  room_type: string | null;
  package_name: string | null;
  package_includes_rooms: boolean;
  package_includes_meals: boolean;
  package_includes_guides: boolean;
  party_size: number;
  total_amount: number;
  deposit_amount: number;
  balance_due: number;
}

export interface PortalData {
  booking: PortalBooking;
  guest: Guest;
  lodge: Pick<
    Lodge,
    | "id"
    | "name"
    | "slug"
    | "location"
    | "description"
    | "logo_url"
    | "accent_color"
    | "phone"
    | "email"
    | "website"
    | "stripe_account_id"
    | "subscription_tier"
  >;
  payments: PortalPayment[];
  guideAssignments: PortalGuideAssignment[];
  guides: PortalGuideInfo[];
  documents: GuestDocument[];
}

// ---------------------------------------------------------------------------
// Query
// ---------------------------------------------------------------------------

export async function getBookingByPortalToken(
  token: string,
): Promise<PortalData | null> {
  const supabase = createAdminClient();

  // 1. Fetch booking by portal_token
  const { data: booking, error } = await supabase
    .from("bookings")
    .select(
      `*, guest:guests(*), room:rooms(id, name, type), package:packages(id, name, includes_rooms, includes_meals, includes_guides)`,
    )
    .eq("portal_token", token)
    .single();

  if (error || !booking) return null;

  // 2. Fetch lodge, payments, guide assignments, and documents in parallel
  const [lodgeResult, paymentsResult, guidesResult, documentsResult] =
    await Promise.all([
      supabase
        .from("lodges")
        .select(
          "id, name, slug, location, description, logo_url, accent_color, phone, email, website, stripe_account_id, subscription_tier",
        )
        .eq("id", booking.lodge_id)
        .single(),
      supabase
        .from("payments")
        .select("id, amount, type, status, created_at")
        .eq("booking_id", booking.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("booking_guides")
        .select(
          "id, guide_id, date, guide:guides(name), water:waters(name), boat:equipment(name), trip_type:trip_types(name)",
        )
        .eq("booking_id", booking.id)
        .order("date", { ascending: true }),
      supabase
        .from("guest_documents")
        .select("*")
        .eq("guest_id", booking.guest_id)
        .order("uploaded_at", { ascending: false }),
    ]);

  if (!lodgeResult.data) return null;

  // 3. Collect unique guide IDs and fetch their full profiles
  const guideIds = [
    ...new Set(
      (guidesResult.data ?? []).map((g: any) => g.guide_id as string),
    ),
  ];

  let guides: PortalGuideInfo[] = [];
  if (guideIds.length > 0) {
    const { data: guideProfiles } = await supabase
      .from("guides")
      .select("id, name, bio, photo_url, specialties")
      .in("id", guideIds);

    guides = (guideProfiles ?? []).map((g: any) => ({
      id: g.id,
      name: g.name,
      bio: g.bio,
      photo_url: g.photo_url,
      specialties: g.specialties ?? [],
    }));
  }

  // 4. Assemble result
  const payments: PortalPayment[] = (paymentsResult.data ?? []).map(
    (p: any) => ({
      id: p.id,
      amount: Number(p.amount),
      type: p.type,
      status: p.status,
      created_at: p.created_at,
    }),
  );

  const guideAssignments: PortalGuideAssignment[] = (
    guidesResult.data ?? []
  ).map((g: any) => ({
    id: g.id,
    guide_id: g.guide_id,
    guide_name: g.guide?.name ?? "Guide",
    date: g.date,
    water_name: g.water?.name ?? null,
    boat_name: g.boat?.name ?? null,
    trip_type_name: g.trip_type?.name ?? null,
  }));

  return {
    booking: {
      id: booking.id,
      lodge_id: booking.lodge_id,
      guest_id: booking.guest_id,
      status: booking.status,
      check_in: booking.check_in,
      check_out: booking.check_out,
      room_name: booking.room?.name ?? null,
      room_type: booking.room?.type ?? null,
      package_name: booking.package?.name ?? null,
      package_includes_rooms: booking.package?.includes_rooms ?? false,
      package_includes_meals: booking.package?.includes_meals ?? false,
      package_includes_guides: booking.package?.includes_guides ?? false,
      party_size: booking.party_size,
      total_amount: Number(booking.total_amount),
      deposit_amount: Number(booking.deposit_amount),
      balance_due: Number(booking.balance_due),
    },
    guest: booking.guest ?? {
      id: "",
      lodge_id: "",
      name: "Guest",
      email: null,
      phone: null,
      address: null,
      skill_level: null,
      dietary: null,
      allergies: null,
      gear_needs: null,
      emergency_contact: null,
      emergency_phone: null,
      notes: null,
      tags: [],
      lifetime_value: 0,
      created_at: "",
    },
    lodge: lodgeResult.data,
    payments,
    guideAssignments,
    guides,
    documents: (documentsResult.data ?? []) as GuestDocument[],
  };
}
