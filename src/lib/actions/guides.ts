"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  guideFormSchema,
  guideAvailabilitySchema,
  bulkAvailabilitySchema,
  guideAssignmentSchema,
  type GuideFormInput,
  type GuideAvailabilityInput,
  type BulkAvailabilityInput,
  type GuideAssignmentInput,
} from "@/lib/validations/guides";
import { checkGuideLimit } from "@/lib/utils/tier-limits";
import { createNotification } from "@/lib/actions/notifications";
import type { SubscriptionTier } from "@/types/database";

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

// ---------------------------------------------------------------------------
// Guide CRUD
// ---------------------------------------------------------------------------

export async function createGuide(
  data: GuideFormInput,
): Promise<ActionResult & { id?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = guideFormSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid guide data" };
  }

  const supabase = await createClient();

  // Check tier limit
  const { data: lodge } = await supabase
    .from("lodges")
    .select("subscription_tier")
    .eq("id", result.lodgeId)
    .single();

  if (lodge) {
    const limit = await checkGuideLimit(
      supabase,
      result.lodgeId,
      lodge.subscription_tier as SubscriptionTier,
    );
    if (!limit.allowed) {
      return {
        error: `Your ${lodge.subscription_tier} plan allows ${limit.limit === -1 ? "unlimited" : limit.limit} guides (${limit.current} active). Upgrade your plan in Settings > Billing to add more.`,
      };
    }
  }

  const { data: newGuide, error } = await supabase
    .from("guides")
    .insert({
      lodge_id: result.lodgeId,
      name: validated.data.name,
      bio: validated.data.bio || null,
      photo_url: validated.data.photo_url,
      specialties: validated.data.specialties,
      pay_rate: validated.data.pay_rate,
      pay_type: validated.data.pay_type,
      active: validated.data.active,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/guides");
  return { success: true, id: newGuide.id };
}

export async function updateGuide(
  id: string,
  data: GuideFormInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = guideFormSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid guide data" };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("guides")
    .update({
      name: validated.data.name,
      bio: validated.data.bio || null,
      photo_url: validated.data.photo_url,
      specialties: validated.data.specialties,
      pay_rate: validated.data.pay_rate,
      pay_type: validated.data.pay_type,
      active: validated.data.active,
    })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/guides");
  revalidatePath(`/guides/${id}`);
  return { success: true };
}

export async function deleteGuide(id: string): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Check for future guide assignments
  const today = new Date().toISOString().split("T")[0];
  const { count } = await supabase
    .from("booking_guides")
    .select("id", { count: "exact", head: true })
    .eq("guide_id", id)
    .gte("date", today);

  if (count && count > 0) {
    return {
      error: `Cannot delete a guide with ${count} upcoming assignment${count > 1 ? "s" : ""}. Remove assignments first or deactivate the guide instead.`,
    };
  }

  const { error } = await supabase
    .from("guides")
    .delete()
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/guides");
  return { success: true };
}

export async function toggleGuideActive(
  id: string,
  active: boolean,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  const { error } = await supabase
    .from("guides")
    .update({ active })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/guides");
  revalidatePath(`/guides/${id}`);
  return { success: true };
}

// ---------------------------------------------------------------------------
// Availability
// ---------------------------------------------------------------------------

export async function setGuideAvailability(
  data: GuideAvailabilityInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = guideAvailabilitySchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid availability data" };
  }

  const supabase = await createClient();

  // If setting to "available", delete the row instead (available is the default)
  if (validated.data.status === "available") {
    await supabase
      .from("guide_availability")
      .delete()
      .eq("guide_id", validated.data.guide_id)
      .eq("date", validated.data.date);
  } else {
    const { error } = await supabase.from("guide_availability").upsert(
      {
        guide_id: validated.data.guide_id,
        date: validated.data.date,
        status: validated.data.status,
      },
      { onConflict: "guide_id,date" },
    );

    if (error) return { error: error.message };

    // Notify if guide has existing assignments on this date
    const { data: guide } = await supabase
      .from("guides")
      .select("name")
      .eq("id", validated.data.guide_id)
      .single();
    const { count: assignmentCount } = await supabase
      .from("booking_guides")
      .select("id", { count: "exact", head: true })
      .eq("guide_id", validated.data.guide_id)
      .eq("date", validated.data.date);

    const guideName = guide?.name ?? "A guide";
    if (assignmentCount && assignmentCount > 0) {
      createNotification({
        lodgeId: result.lodgeId,
        type: "guide_availability_change",
        message: `${guideName} marked as "${validated.data.status}" on ${validated.data.date} but has ${assignmentCount} assignment${assignmentCount > 1 ? "s" : ""}`,
        link: "/guides",
      }).catch(() => {});
    }
  }

  revalidatePath("/guides");
  return { success: true };
}

export async function setBulkAvailability(
  data: BulkAvailabilityInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = bulkAvailabilitySchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid availability data" };
  }

  if (validated.data.end_date < validated.data.start_date) {
    return { error: "End date must be on or after start date" };
  }

  const supabase = await createClient();

  // Generate date range
  const dates: string[] = [];
  const current = new Date(validated.data.start_date + "T12:00:00");
  const end = new Date(validated.data.end_date + "T12:00:00");
  while (current <= end) {
    dates.push(current.toISOString().split("T")[0]);
    current.setDate(current.getDate() + 1);
  }

  if (dates.length > 90) {
    return { error: "Cannot set availability for more than 90 days at once" };
  }

  if (validated.data.status === "available") {
    // Delete all availability rows for this range
    const { error } = await supabase
      .from("guide_availability")
      .delete()
      .eq("guide_id", validated.data.guide_id)
      .gte("date", validated.data.start_date)
      .lte("date", validated.data.end_date);

    if (error) return { error: error.message };
  } else {
    const rows = dates.map((date) => ({
      guide_id: validated.data.guide_id,
      date,
      status: validated.data.status,
    }));

    const { error } = await supabase
      .from("guide_availability")
      .upsert(rows, { onConflict: "guide_id,date" });

    if (error) return { error: error.message };
  }

  revalidatePath("/guides");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Guide Assignments
// ---------------------------------------------------------------------------

export async function createGuideAssignment(
  data: GuideAssignmentInput,
): Promise<ActionResult & { id?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = guideAssignmentSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid assignment data" };
  }

  const supabase = await createClient();

  // Check if guide is already assigned on this date
  const { count: existingCount } = await supabase
    .from("booking_guides")
    .select("id", { count: "exact", head: true })
    .eq("guide_id", validated.data.guide_id)
    .eq("date", validated.data.date);

  if (existingCount && existingCount > 0) {
    return { error: "This guide is already assigned on this date" };
  }

  // Check guide availability
  const { data: avail } = await supabase
    .from("guide_availability")
    .select("status")
    .eq("guide_id", validated.data.guide_id)
    .eq("date", validated.data.date)
    .single();

  if (avail && avail.status !== "available") {
    return {
      error: `Guide is marked as "${avail.status}" on this date`,
    };
  }

  const { data: newAssignment, error } = await supabase
    .from("booking_guides")
    .insert({
      booking_id: validated.data.booking_id,
      guide_id: validated.data.guide_id,
      date: validated.data.date,
      water_id: validated.data.water_id || null,
      boat_id: validated.data.boat_id || null,
      trip_type_id: validated.data.trip_type_id || null,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/guides");
  revalidatePath(`/bookings/${validated.data.booking_id}`);
  return { success: true, id: newAssignment.id };
}

export async function deleteGuideAssignment(
  id: string,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Get the booking_id before deleting for revalidation
  const { data: assignment } = await supabase
    .from("booking_guides")
    .select("booking_id")
    .eq("id", id)
    .single();

  const { error } = await supabase
    .from("booking_guides")
    .delete()
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/guides");
  if (assignment?.booking_id) {
    revalidatePath(`/bookings/${assignment.booking_id}`);
  }
  return { success: true };
}
