"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  lodgeDetailsSchema,
  roomsStepSchema,
  guidesStepSchema,
  watersStepSchema,
  tripTypesStepSchema,
  packagesStepSchema,
  brandingSchema,
  type LodgeDetailsInput,
  type RoomsStepInput,
  type GuidesStepInput,
  type WatersStepInput,
  type TripTypesStepInput,
  type PackagesStepInput,
  type BrandingInput,
} from "@/lib/validations/onboarding";

type ActionResult = { success: true } | { error: string };

async function getLodgeId(): Promise<{ lodgeId: string } | { error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Not authenticated" };
  }

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) {
    return { error: "No lodge found" };
  }

  return { lodgeId: profile.lodge_id };
}

// Step 1: Lodge Details
export async function updateLodgeDetails(
  data: LodgeDetailsInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = lodgeDetailsSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid lodge details" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("lodges")
    .update({
      location: validated.data.location,
      description: validated.data.description || null,
      phone: validated.data.phone || null,
      email: validated.data.email || null,
      website: validated.data.website || null,
      onboarding_step: 1,
    })
    .eq("id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/onboarding");
  return { success: true };
}

// Step 2: Rooms
export async function saveRooms(data: RoomsStepInput): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = roomsStepSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid room data" };
  }

  const supabase = await createClient();

  // Delete existing rooms for this lodge
  await supabase.from("rooms").delete().eq("lodge_id", result.lodgeId);

  // Insert new rooms
  const rooms = validated.data.rooms.map((room, i) => ({
    lodge_id: result.lodgeId,
    name: room.name,
    type: room.type,
    capacity: room.capacity,
    rate: room.rate,
    amenities: room.amenities,
    description: room.description || null,
    sort_order: i,
  }));

  const { error: insertError } = await supabase.from("rooms").insert(rooms);
  if (insertError) return { error: insertError.message };

  // Advance step
  await supabase
    .from("lodges")
    .update({ onboarding_step: 2 })
    .eq("id", result.lodgeId);

  revalidatePath("/onboarding");
  return { success: true };
}

// Step 3: Guides
export async function saveGuides(
  data: GuidesStepInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = guidesStepSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid guide data" };
  }

  const supabase = await createClient();

  await supabase.from("guides").delete().eq("lodge_id", result.lodgeId);

  const guides = validated.data.guides.map((guide) => ({
    lodge_id: result.lodgeId,
    name: guide.name,
    bio: guide.bio || null,
    specialties: guide.specialties,
    pay_rate: guide.pay_rate ?? null,
    pay_type: guide.pay_type ?? null,
    active: true,
  }));

  const { error: insertError } = await supabase.from("guides").insert(guides);
  if (insertError) return { error: insertError.message };

  await supabase
    .from("lodges")
    .update({ onboarding_step: 3 })
    .eq("id", result.lodgeId);

  revalidatePath("/onboarding");
  return { success: true };
}

// Step 4: Waters
export async function saveWaters(
  data: WatersStepInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = watersStepSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid water data" };
  }

  const supabase = await createClient();

  await supabase.from("waters").delete().eq("lodge_id", result.lodgeId);

  const waters = validated.data.waters.map((water) => ({
    lodge_id: result.lodgeId,
    name: water.name,
    max_anglers: water.max_anglers,
    max_boats: water.max_boats,
    description: water.description || null,
    species: water.species,
  }));

  const { error: insertError } = await supabase.from("waters").insert(waters);
  if (insertError) return { error: insertError.message };

  await supabase
    .from("lodges")
    .update({ onboarding_step: 4 })
    .eq("id", result.lodgeId);

  revalidatePath("/onboarding");
  return { success: true };
}

// Step 5: Trip Types
export async function saveTripTypes(
  data: TripTypesStepInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = tripTypesStepSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid trip type data" };
  }

  const supabase = await createClient();

  await supabase.from("trip_types").delete().eq("lodge_id", result.lodgeId);

  const tripTypes = validated.data.trip_types.map((tt) => ({
    lodge_id: result.lodgeId,
    name: tt.name,
    duration: tt.duration,
    description: tt.description || null,
    base_rate: tt.base_rate,
  }));

  const { error: insertError } = await supabase
    .from("trip_types")
    .insert(tripTypes);
  if (insertError) return { error: insertError.message };

  await supabase
    .from("lodges")
    .update({ onboarding_step: 5 })
    .eq("id", result.lodgeId);

  revalidatePath("/onboarding");
  return { success: true };
}

// Step 6: Packages
export async function savePackages(
  data: PackagesStepInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = packagesStepSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid package data" };
  }

  const supabase = await createClient();

  await supabase.from("packages").delete().eq("lodge_id", result.lodgeId);

  const packages = validated.data.packages.map((pkg) => ({
    lodge_id: result.lodgeId,
    name: pkg.name,
    description: pkg.description || null,
    includes_rooms: pkg.includes_rooms,
    includes_meals: pkg.includes_meals,
    includes_guides: pkg.includes_guides,
    base_rate: pkg.base_rate,
    nights: pkg.nights,
  }));

  const { error: insertError } = await supabase
    .from("packages")
    .insert(packages);
  if (insertError) return { error: insertError.message };

  await supabase
    .from("lodges")
    .update({ onboarding_step: 6 })
    .eq("id", result.lodgeId);

  revalidatePath("/onboarding");
  return { success: true };
}

// Step 7: Advance past payment (placeholder)
export async function advanceStep(step: number): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();
  const { error } = await supabase
    .from("lodges")
    .update({ onboarding_step: step })
    .eq("id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/onboarding");
  return { success: true };
}

// Step 8: Branding + complete onboarding
export async function completeOnboarding(
  data: BrandingInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = brandingSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid branding data" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("lodges")
    .update({
      accent_color: validated.data.accent_color,
      logo_url: validated.data.logo_url,
      onboarding_step: 8,
      onboarding_completed: true,
    })
    .eq("id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/onboarding");
  revalidatePath("/dashboard");
  return { success: true };
}
