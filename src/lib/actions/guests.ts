"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { guestSchema, type GuestInput } from "@/lib/validations/guests";

type ActionResult = { success: true } | { error: string };

// ---------------------------------------------------------------------------
// Auth helper
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export async function createGuest(
  data: GuestInput,
): Promise<ActionResult & { id?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = guestSchema.safeParse(data);
  if (!validated.success) {
    const firstError =
      validated.error.issues[0]?.message ?? "Invalid guest data";
    return { error: firstError };
  }

  const supabase = await createClient();
  const d = validated.data;

  const { data: newGuest, error } = await supabase
    .from("guests")
    .insert({
      lodge_id: result.lodgeId,
      name: d.name,
      email: d.email || null,
      phone: d.phone || null,
      address: d.address || null,
      skill_level: d.skill_level || null,
      dietary: d.dietary || null,
      allergies: d.allergies || null,
      gear_needs: d.gear_needs || null,
      emergency_contact: d.emergency_contact || null,
      emergency_phone: d.emergency_phone || null,
      notes: d.notes || null,
      tags: d.tags ?? [],
      lifetime_value: 0,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/guests");
  return { success: true, id: newGuest.id };
}

export async function updateGuest(
  id: string,
  data: GuestInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = guestSchema.safeParse(data);
  if (!validated.success) {
    const firstError =
      validated.error.issues[0]?.message ?? "Invalid guest data";
    return { error: firstError };
  }

  const supabase = await createClient();
  const d = validated.data;

  const { error } = await supabase
    .from("guests")
    .update({
      name: d.name,
      email: d.email || null,
      phone: d.phone || null,
      address: d.address || null,
      skill_level: d.skill_level || null,
      dietary: d.dietary || null,
      allergies: d.allergies || null,
      gear_needs: d.gear_needs || null,
      emergency_contact: d.emergency_contact || null,
      emergency_phone: d.emergency_phone || null,
      notes: d.notes || null,
      tags: d.tags ?? [],
    })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/guests");
  revalidatePath(`/guests/${id}`);
  return { success: true };
}

export async function deleteGuest(id: string): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Check for active bookings
  const { count } = await supabase
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("guest_id", id)
    .in("status", ["inquiry", "confirmed", "checked_in"]);

  if (count && count > 0) {
    return {
      error:
        "Cannot delete a guest with active bookings. Cancel or complete their bookings first.",
    };
  }

  const { error } = await supabase
    .from("guests")
    .delete()
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/guests");
  return { success: true };
}
