"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { equipmentSchema, type EquipmentInput } from "@/lib/validations/equipment";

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

export async function createEquipment(
  data: EquipmentInput,
): Promise<ActionResult & { id?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = equipmentSchema.safeParse(data);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid equipment data" };
  }

  const supabase = await createClient();

  const { data: newItem, error } = await supabase
    .from("equipment")
    .insert({
      lodge_id: result.lodgeId,
      name: validated.data.name,
      type: validated.data.type,
      max_per_day: validated.data.max_per_day,
      status: validated.data.status,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/equipment");
  return { success: true, id: newItem.id };
}

export async function updateEquipment(
  id: string,
  data: EquipmentInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = equipmentSchema.safeParse(data);
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Invalid equipment data" };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("equipment")
    .update({
      name: validated.data.name,
      type: validated.data.type,
      max_per_day: validated.data.max_per_day,
      status: validated.data.status,
    })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/equipment");
  revalidatePath(`/equipment/${id}`);
  return { success: true };
}

export async function deleteEquipment(id: string): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Guard: check both tables for future assignments
  const today = new Date().toISOString().split("T")[0];

  const [boatGuardResult, assignmentGuardResult] = await Promise.all([
    // Boats assigned via booking_guides
    supabase
      .from("booking_guides")
      .select("id", { count: "exact", head: true })
      .eq("boat_id", id)
      .gte("date", today),
    // Any equipment via equipment_assignments
    supabase
      .from("equipment_assignments")
      .select("id", { count: "exact", head: true })
      .eq("equipment_id", id)
      .gte("date", today),
  ]);

  const totalCount =
    (boatGuardResult.count ?? 0) + (assignmentGuardResult.count ?? 0);

  if (totalCount > 0) {
    return {
      error: `Cannot delete this equipment — it has ${totalCount} upcoming assignment${totalCount > 1 ? "s" : ""}. Remove or reassign them first.`,
    };
  }

  const { error } = await supabase
    .from("equipment")
    .delete()
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/equipment");
  return { success: true };
}
