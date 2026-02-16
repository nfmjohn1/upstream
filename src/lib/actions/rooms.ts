"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { roomSchema, roomStatusSchema, type RoomInput } from "@/lib/validations/rooms";
import { checkRoomLimit } from "@/lib/utils/tier-limits";
import type { RoomStatus, SubscriptionTier } from "@/types/database";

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

export async function createRoom(
  data: RoomInput,
): Promise<ActionResult & { id?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = roomSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid room data" };
  }

  const supabase = await createClient();

  // Check tier limit
  const { data: lodge } = await supabase
    .from("lodges")
    .select("subscription_tier")
    .eq("id", result.lodgeId)
    .single();

  if (lodge) {
    const limit = await checkRoomLimit(
      supabase,
      result.lodgeId,
      lodge.subscription_tier as SubscriptionTier,
    );
    if (!limit.allowed) {
      return {
        error: `Your ${lodge.subscription_tier} plan allows ${limit.limit} rooms (${limit.current} in use). Upgrade your plan in Settings > Billing to add more.`,
      };
    }
  }

  // Get next sort_order
  const { data: maxRoom } = await supabase
    .from("rooms")
    .select("sort_order")
    .eq("lodge_id", result.lodgeId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .single();

  const nextOrder = (maxRoom?.sort_order ?? -1) + 1;

  const { data: newRoom, error } = await supabase
    .from("rooms")
    .insert({
      lodge_id: result.lodgeId,
      name: validated.data.name,
      type: validated.data.type,
      capacity: validated.data.capacity,
      rate: validated.data.rate,
      amenities: validated.data.amenities,
      description: validated.data.description || null,
      sort_order: nextOrder,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/rooms");
  return { success: true, id: newRoom.id };
}

export async function updateRoom(
  id: string,
  data: RoomInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = roomSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid room data" };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("rooms")
    .update({
      name: validated.data.name,
      type: validated.data.type,
      capacity: validated.data.capacity,
      rate: validated.data.rate,
      amenities: validated.data.amenities,
      description: validated.data.description || null,
    })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/rooms");
  revalidatePath(`/rooms/${id}`);
  return { success: true };
}

export async function updateRoomStatus(
  id: string,
  status: RoomStatus,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = roomStatusSchema.safeParse({ status });
  if (!validated.success) {
    return { error: "Invalid status" };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("rooms")
    .update({ status: validated.data.status })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/rooms");
  revalidatePath(`/rooms/${id}`);
  return { success: true };
}

export async function deleteRoom(id: string): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Check for active bookings
  const { count } = await supabase
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("room_id", id)
    .in("status", ["confirmed", "checked_in"]);

  if (count && count > 0) {
    return { error: "Cannot delete a room with active bookings. Reassign or cancel bookings first." };
  }

  const { error } = await supabase
    .from("rooms")
    .delete()
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/rooms");
  return { success: true };
}
