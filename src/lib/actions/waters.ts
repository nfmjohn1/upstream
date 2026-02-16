"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { waterSchema, type WaterInput } from "@/lib/validations/waters";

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

export async function createWater(
  data: WaterInput,
): Promise<ActionResult & { id?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = waterSchema.safeParse(data);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid water data" };
  }

  const supabase = await createClient();

  const { data: newWater, error } = await supabase
    .from("waters")
    .insert({
      lodge_id: result.lodgeId,
      name: validated.data.name,
      max_anglers: validated.data.max_anglers,
      max_boats: validated.data.max_boats,
      description: validated.data.description || null,
      species: validated.data.species,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/waters");
  return { success: true, id: newWater.id };
}

export async function updateWater(
  id: string,
  data: WaterInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = waterSchema.safeParse(data);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid water data" };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("waters")
    .update({
      name: validated.data.name,
      max_anglers: validated.data.max_anglers,
      max_boats: validated.data.max_boats,
      description: validated.data.description || null,
      species: validated.data.species,
    })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/waters");
  revalidatePath(`/waters/${id}`);
  return { success: true };
}

export async function deleteWater(id: string): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Guard: check for active guide assignments referencing this water
  const today = new Date().toISOString().split("T")[0];
  const { count } = await supabase
    .from("booking_guides")
    .select("id", { count: "exact", head: true })
    .eq("water_id", id)
    .gte("date", today);

  if (count && count > 0) {
    return {
      error: `Cannot delete this water — it has ${count} upcoming guide assignment${count > 1 ? "s" : ""}. Remove or reassign them first.`,
    };
  }

  const { error } = await supabase
    .from("waters")
    .delete()
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/waters");
  return { success: true };
}
