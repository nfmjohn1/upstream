"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  bookingSchema,
  bookingStatusSchema,
  quickGuestSchema,
  type BookingInput,
  type QuickGuestInput,
} from "@/lib/validations/bookings";
import { searchGuests, getAvailableRooms } from "@/lib/queries/bookings";
import { sendLifecycleEmail } from "@/lib/actions/email";
import { createNotification } from "@/lib/actions/notifications";
import type { BookingStatus } from "@/types/database";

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
// Status transition map
// ---------------------------------------------------------------------------

const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  inquiry: ["confirmed", "cancelled"],
  confirmed: ["checked_in", "cancelled"],
  checked_in: ["checked_out"],
  checked_out: ["completed"],
  completed: [],
  cancelled: [],
};

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export async function createBooking(
  data: BookingInput,
): Promise<ActionResult & { id?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = bookingSchema.safeParse(data);
  if (!validated.success) {
    const firstError = validated.error.issues[0]?.message ?? "Invalid booking data";
    return { error: firstError };
  }

  const supabase = await createClient();
  const d = validated.data;
  const balanceDue = d.total_amount - d.deposit_amount;

  const { data: newBooking, error } = await supabase
    .from("bookings")
    .insert({
      lodge_id: result.lodgeId,
      guest_id: d.guest_id,
      status: "inquiry" as BookingStatus,
      check_in: d.check_in,
      check_out: d.check_out,
      room_id: d.room_id || null,
      package_id: d.package_id || null,
      party_size: d.party_size,
      total_amount: d.total_amount,
      deposit_amount: d.deposit_amount,
      balance_due: balanceDue < 0 ? 0 : balanceDue,
      notes: d.notes || null,
      source: d.source,
      pricing_snapshot: d.pricing_snapshot ?? null,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  // Fire-and-forget: notify staff of new booking
  const guestName = d.guest_id ? await getGuestName(supabase, d.guest_id) : "A guest";
  createNotification({
    lodgeId: result.lodgeId,
    type: "new_booking",
    message: `New booking from ${guestName} (${d.check_in} – ${d.check_out})`,
    link: `/bookings/${newBooking.id}`,
  }).catch(() => {});

  // Check for overbooking on the same room + dates
  if (d.room_id) {
    const { count } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("lodge_id", result.lodgeId)
      .eq("room_id", d.room_id)
      .neq("id", newBooking.id)
      .lt("check_in", d.check_out)
      .gt("check_out", d.check_in)
      .in("status", ["inquiry", "confirmed", "checked_in"]);

    if (count && count > 0) {
      createNotification({
        lodgeId: result.lodgeId,
        type: "overbooking_warning",
        message: `Possible overbooking: room assigned to ${guestName} overlaps with ${count} other booking${count > 1 ? "s" : ""}`,
        link: `/bookings/${newBooking.id}`,
      }).catch(() => {});
    }
  }

  revalidatePath("/bookings");
  revalidatePath("/dashboard");
  return { success: true, id: newBooking.id };
}

async function getGuestName(supabase: any, guestId: string): Promise<string> {
  const { data } = await supabase
    .from("guests")
    .select("name")
    .eq("id", guestId)
    .single();
  return data?.name ?? "A guest";
}

export async function updateBooking(
  id: string,
  data: BookingInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = bookingSchema.safeParse(data);
  if (!validated.success) {
    const firstError = validated.error.issues[0]?.message ?? "Invalid booking data";
    return { error: firstError };
  }

  const supabase = await createClient();
  const d = validated.data;
  const balanceDue = d.total_amount - d.deposit_amount;

  const { error } = await supabase
    .from("bookings")
    .update({
      guest_id: d.guest_id,
      check_in: d.check_in,
      check_out: d.check_out,
      room_id: d.room_id || null,
      package_id: d.package_id || null,
      party_size: d.party_size,
      total_amount: d.total_amount,
      deposit_amount: d.deposit_amount,
      balance_due: balanceDue < 0 ? 0 : balanceDue,
      notes: d.notes || null,
      source: d.source,
      pricing_snapshot: d.pricing_snapshot ?? null,
    })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/bookings");
  revalidatePath(`/bookings/${id}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateBookingStatus(
  id: string,
  newStatus: BookingStatus,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = bookingStatusSchema.safeParse({ status: newStatus });
  if (!validated.success) {
    return { error: "Invalid status" };
  }

  const supabase = await createClient();

  // Fetch current booking to check transition validity
  const { data: booking, error: fetchError } = await supabase
    .from("bookings")
    .select("status, room_id")
    .eq("id", id)
    .eq("lodge_id", result.lodgeId)
    .single();

  if (fetchError || !booking) {
    return { error: "Booking not found" };
  }

  const currentStatus = booking.status as BookingStatus;
  const allowed = VALID_TRANSITIONS[currentStatus];

  if (!allowed.includes(newStatus)) {
    return {
      error: `Cannot transition from "${currentStatus.replace("_", " ")}" to "${newStatus.replace("_", " ")}"`,
    };
  }

  // Update booking status
  const { error: updateError } = await supabase
    .from("bookings")
    .update({ status: newStatus })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (updateError) return { error: updateError.message };

  // Sync room status
  if (booking.room_id) {
    if (newStatus === "checked_in") {
      await supabase
        .from("rooms")
        .update({ status: "occupied" })
        .eq("id", booking.room_id);
    } else if (
      newStatus === "checked_out" ||
      (newStatus === "cancelled" && currentStatus === "checked_in")
    ) {
      await supabase
        .from("rooms")
        .update({ status: "cleaning" })
        .eq("id", booking.room_id);
    }
  }

  revalidatePath("/bookings");
  revalidatePath(`/bookings/${id}`);
  revalidatePath("/rooms");
  revalidatePath("/dashboard");

  // Fire-and-forget lifecycle emails (never block the status update)
  if (newStatus === "confirmed") {
    sendLifecycleEmail({
      bookingId: id,
      triggerEvent: "booking_confirmed",
    }).catch(() => {});
  }

  return { success: true };
}

export async function deleteBooking(id: string): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Only allow deleting inquiry or cancelled bookings
  const { data: booking } = await supabase
    .from("bookings")
    .select("status")
    .eq("id", id)
    .eq("lodge_id", result.lodgeId)
    .single();

  if (!booking) return { error: "Booking not found" };

  if (!["inquiry", "cancelled"].includes(booking.status)) {
    return {
      error: "Only inquiry or cancelled bookings can be deleted. Cancel the booking first.",
    };
  }

  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/bookings");
  revalidatePath("/dashboard");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Guest helpers (used by booking form)
// ---------------------------------------------------------------------------

export async function createQuickGuest(
  data: QuickGuestInput,
): Promise<ActionResult & { id?: string; name?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = quickGuestSchema.safeParse(data);
  if (!validated.success) {
    return { error: "Invalid guest data" };
  }

  const supabase = await createClient();

  const { data: newGuest, error } = await supabase
    .from("guests")
    .insert({
      lodge_id: result.lodgeId,
      name: validated.data.name,
      email: validated.data.email || null,
      phone: validated.data.phone || null,
      tags: [],
      lifetime_value: 0,
    })
    .select("id, name")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/guests");
  return { success: true, id: newGuest.id, name: newGuest.name };
}

export async function searchGuestsAction(
  query: string,
): Promise<GuestSearchResult[]> {
  const result = await getLodgeId();
  if ("error" in result) return [];

  const supabase = await createClient();
  return searchGuests(supabase, result.lodgeId, query);
}

type GuestSearchResult = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
};

export async function fetchAvailableRooms(
  checkIn: string,
  checkOut: string,
  excludeBookingId?: string,
): Promise<AvailableRoomResult[]> {
  const result = await getLodgeId();
  if ("error" in result) return [];

  const supabase = await createClient();
  return getAvailableRooms(
    supabase,
    result.lodgeId,
    checkIn,
    checkOut,
    excludeBookingId,
  );
}

type AvailableRoomResult = {
  id: string;
  name: string;
  type: string;
  capacity: number;
  rate: number;
};
