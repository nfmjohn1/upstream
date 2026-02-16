import type { SupabaseClient } from "@supabase/supabase-js";
import type { EmailTriggerEvent } from "@/types/database";
import { getActiveTemplateByTrigger } from "@/lib/queries/email";
import { sendEmail } from "./resend";
import { replaceMergeTags, buildMergeTagContext } from "./merge-tags";

/**
 * Shared lifecycle email send logic.
 * Called by both server actions (with authed client) and
 * the Stripe webhook handler (with admin client).
 *
 * Never throws — all errors are caught and logged.
 */
export async function sendLifecycleEmailDirect(opts: {
  supabase: SupabaseClient;
  bookingId: string;
  lodgeId: string;
  triggerEvent: EmailTriggerEvent;
}): Promise<{ success: boolean; error?: string }> {
  const { supabase, bookingId, lodgeId, triggerEvent } = opts;

  try {
    // 1. Get active template for this trigger
    const template = await getActiveTemplateByTrigger(
      supabase,
      lodgeId,
      triggerEvent,
    );
    if (!template) {
      // No template or disabled — silently skip
      return { success: true };
    }

    // 2. Fetch booking with guest, room, package joins
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .select(
        "id, lodge_id, guest_id, check_in, check_out, party_size, total_amount, deposit_amount, balance_due, portal_token, room_id, package_id, guest:guests(id, name, email), room:rooms(name), package:packages(name)",
      )
      .eq("id", bookingId)
      .single();

    if (bookingError || !booking) {
      console.error("[email] Booking not found:", bookingId);
      return { success: false, error: "Booking not found" };
    }

    const guest = booking.guest as any;
    if (!guest?.email) {
      console.error("[email] Guest has no email:", booking.guest_id);
      return { success: false, error: "Guest has no email address" };
    }

    // 3. Fetch lodge details
    const { data: lodge } = await supabase
      .from("lodges")
      .select("name, phone, email, location")
      .eq("id", lodgeId)
      .single();

    if (!lodge) {
      return { success: false, error: "Lodge not found" };
    }

    // 4. Fetch guide names for this booking
    const { data: guideRows } = await supabase
      .from("booking_guides")
      .select("guide:guides(name)")
      .eq("booking_id", bookingId);

    const guideNames = [
      ...new Set(
        (guideRows ?? [])
          .map((r: any) => r.guide?.name)
          .filter(Boolean) as string[],
      ),
    ];

    // 5. Build merge tag context
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? "https://upstream.app";

    const context = buildMergeTagContext({
      guest: { name: guest.name, email: guest.email },
      lodge,
      booking: {
        check_in: booking.check_in,
        check_out: booking.check_out,
        party_size: booking.party_size,
        total_amount: booking.total_amount,
        deposit_amount: booking.deposit_amount,
        balance_due: booking.balance_due,
        portal_token: booking.portal_token,
      },
      room: (booking.room as any) ?? null,
      packageName: (booking.package as any)?.name ?? null,
      guideNames,
      baseUrl,
    });

    // 6. Replace merge tags in subject + body
    const subject = replaceMergeTags(template.subject, context);
    const html = replaceMergeTags(template.body_html, context);

    // 7. Send
    const result = await sendEmail({
      to: guest.email,
      subject,
      html,
      replyTo: lodge.email ?? undefined,
    });

    // 8. Log to email_logs
    await supabase.from("email_logs").insert({
      lodge_id: lodgeId,
      guest_id: guest.id,
      booking_id: bookingId,
      template_id: template.id,
      to_email: guest.email,
      subject,
      status: result.success ? "sent" : "failed",
    });

    return result.success
      ? { success: true }
      : { success: false, error: result.error };
  } catch (err: any) {
    console.error("[email] sendLifecycleEmailDirect failed:", err);
    return { success: false, error: err.message ?? "Unknown error" };
  }
}
