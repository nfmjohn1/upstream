export type UserRole = "owner" | "manager" | "guide" | "front_desk" | "kitchen";

export type BookingStatus =
  | "inquiry"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "completed"
  | "cancelled";

export type RoomStatus = "available" | "occupied" | "maintenance" | "cleaning";

export type RoomType = "single" | "double" | "cabin" | "suite";

export type GuideAvailabilityStatus = "available" | "off" | "vacation" | "sick";

export type PaymentType = "deposit" | "balance" | "refund" | "retail";

export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";

export type EquipmentType = "boat" | "rod" | "waders" | "reel" | "other";

export type DocumentType = "waiver" | "license" | "passport" | "other";

export type SubscriptionTier = "starter" | "professional" | "enterprise";

export interface Lodge {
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
  onboarding_completed: boolean;
  onboarding_step: number;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  lodge_id: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Room {
  id: string;
  lodge_id: string;
  name: string;
  type: RoomType;
  capacity: number;
  rate: number;
  amenities: string[];
  description: string | null;
  photo_url: string | null;
  status: RoomStatus;
  sort_order: number;
  created_at: string;
}

export interface Guide {
  id: string;
  lodge_id: string;
  user_id: string | null;
  name: string;
  bio: string | null;
  photo_url: string | null;
  specialties: string[];
  pay_rate: number | null;
  pay_type: "flat" | "percentage" | null;
  active: boolean;
  created_at: string;
}

export interface GuideAvailability {
  id: string;
  guide_id: string;
  date: string;
  status: GuideAvailabilityStatus;
}

export interface Water {
  id: string;
  lodge_id: string;
  name: string;
  max_anglers: number;
  max_boats: number;
  description: string | null;
  species: string[];
  created_at: string;
}

export interface TripType {
  id: string;
  lodge_id: string;
  name: string;
  duration: string;
  description: string | null;
  base_rate: number;
  created_at: string;
}

export interface Package {
  id: string;
  lodge_id: string;
  name: string;
  description: string | null;
  includes_rooms: boolean;
  includes_meals: boolean;
  includes_guides: boolean;
  base_rate: number;
  nights: number;
  created_at: string;
}

export interface Guest {
  id: string;
  lodge_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  skill_level: "beginner" | "intermediate" | "advanced" | "expert" | null;
  dietary: string | null;
  allergies: string | null;
  gear_needs: string | null;
  emergency_contact: string | null;
  emergency_phone: string | null;
  notes: string | null;
  tags: string[];
  lifetime_value: number;
  created_at: string;
}

export interface Booking {
  id: string;
  lodge_id: string;
  guest_id: string;
  status: BookingStatus;
  check_in: string;
  check_out: string;
  room_id: string | null;
  package_id: string | null;
  party_size: number;
  total_amount: number;
  deposit_amount: number;
  balance_due: number;
  notes: string | null;
  source: string | null;
  portal_token: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  guest?: Guest;
  room?: Room;
}

export interface BookingGuide {
  id: string;
  booking_id: string;
  guide_id: string;
  date: string;
  water_id: string | null;
  boat_id: string | null;
  trip_type_id: string | null;
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  type: PaymentType;
  stripe_payment_id: string | null;
  status: PaymentStatus;
  created_at: string;
}

export interface Equipment {
  id: string;
  lodge_id: string;
  type: EquipmentType;
  name: string;
  status: "available" | "in_use" | "maintenance";
  max_per_day: number;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  lodge_id: string;
  type: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface SeasonalRate {
  id: string;
  lodge_id: string;
  name: string;
  start_date: string;
  end_date: string;
  multiplier: number;
  applies_to: "room" | "package" | "trip";
  created_at: string;
}
