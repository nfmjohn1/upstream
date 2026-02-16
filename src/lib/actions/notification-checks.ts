"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { createNotification } from "@/lib/actions/notifications";

/**
 * Checks for time-based notification conditions and creates alerts:
 * - Waivers not signed within 7 days of arrival
 * - Balances overdue within 14 days of arrival
 *
 * Designed to be called once per session (e.g., on dashboard load).
 * Deduplicates by checking if a similar notification already exists today.
 */
export async function runNotificationChecks(): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();
  if (!profile?.lodge_id) return;

  const lodgeId = profile.lodge_id;
  const today = new Date().toISOString().split("T")[0];
  const sevenDaysOut = new Date(Date.now() + 7 * 86_400_000)
    .toISOString()
    .split("T")[0];
  const fourteenDaysOut = new Date(Date.now() + 14 * 86_400_000)
    .toISOString()
    .split("T")[0];

  // Dedupe: check if we already created these check-based notifications today
  const todayStart = today + "T00:00:00";
  const { count: existingToday } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .in("type", ["waiver_not_signed", "balance_overdue"])
    .gte("created_at", todayStart);

  if (existingToday && existingToday > 0) return; // Already ran today

  const admin = createAdminClient();

  // --- Waiver not signed (arriving within 7 days) ---
  const { data: upcomingBookings } = await admin
    .from("bookings")
    .select("id, check_in, guest:guests(name)")
    .eq("lodge_id", lodgeId)
    .in("status", ["confirmed", "inquiry"])
    .gte("check_in", today)
    .lte("check_in", sevenDaysOut);

  if (upcomingBookings && upcomingBookings.length > 0) {
    for (const booking of upcomingBookings) {
      // Check if guest has a signed waiver for this booking
      const { count: waiverCount } = await admin
        .from("guest_documents")
        .select("id", { count: "exact", head: true })
        .eq("booking_id", booking.id)
        .eq("type", "waiver")
        .not("signed_at", "is", null);

      if (!waiverCount || waiverCount === 0) {
        const guestName = (booking as any).guest?.name ?? "A guest";
        const daysUntil = Math.floor(
          (new Date(booking.check_in).getTime() - Date.now()) / 86_400_000,
        );
        createNotification({
          lodgeId,
          type: "waiver_not_signed",
          message: `${guestName} has not signed their waiver — arriving in ${daysUntil} day${daysUntil !== 1 ? "s" : ""}`,
          link: `/bookings/${booking.id}`,
        }).catch(() => {});
      }
    }
  }

  // --- Balance overdue (arriving within 14 days with balance > 0) ---
  const { data: overdueBookings } = await admin
    .from("bookings")
    .select("id, check_in, balance_due, guest:guests(name)")
    .eq("lodge_id", lodgeId)
    .in("status", ["confirmed"])
    .gte("check_in", today)
    .lte("check_in", fourteenDaysOut)
    .gt("balance_due", 0);

  if (overdueBookings && overdueBookings.length > 0) {
    for (const booking of overdueBookings) {
      const guestName = (booking as any).guest?.name ?? "A guest";
      const daysUntil = Math.floor(
        (new Date(booking.check_in).getTime() - Date.now()) / 86_400_000,
      );
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(booking.balance_due);
      createNotification({
        lodgeId,
        type: "balance_overdue",
        message: `${guestName} owes ${formatted} — arriving in ${daysUntil} day${daysUntil !== 1 ? "s" : ""}`,
        link: `/bookings/${booking.id}`,
      }).catch(() => {});
    }
  }
}
