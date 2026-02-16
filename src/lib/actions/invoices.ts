"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getNextInvoiceNumber } from "@/lib/queries/invoices";
import { sendEmail } from "@/lib/email/resend";
import { buildInvoiceEmailHtml } from "@/lib/email/invoice-email";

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
// Create invoice
// ---------------------------------------------------------------------------

export async function createInvoice(
  bookingId: string,
): Promise<ActionResult & { invoiceId?: string; invoiceNumber?: string }> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Fetch booking to get total_amount
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select("total_amount, lodge_id")
    .eq("id", bookingId)
    .eq("lodge_id", result.lodgeId)
    .single();

  if (bookingError || !booking) return { error: "Booking not found" };

  // Generate next invoice number
  const number = await getNextInvoiceNumber(supabase, result.lodgeId);

  // Insert invoice record
  const { data: invoice, error } = await supabase
    .from("invoices")
    .insert({
      booking_id: bookingId,
      lodge_id: result.lodgeId,
      number,
      amount: booking.total_amount,
    })
    .select("id, number")
    .single();

  if (error) return { error: error.message };

  revalidatePath(`/bookings/${bookingId}`);
  return { success: true, invoiceId: invoice.id, invoiceNumber: invoice.number };
}

// ---------------------------------------------------------------------------
// Send invoice email
// ---------------------------------------------------------------------------

export async function sendInvoiceEmail(
  invoiceId: string,
  toEmail: string,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Fetch invoice
  const { data: invoice } = await supabase
    .from("invoices")
    .select("id, number, amount, booking_id")
    .eq("id", invoiceId)
    .eq("lodge_id", result.lodgeId)
    .single();

  if (!invoice) return { error: "Invoice not found" };

  // Fetch booking with guest + room
  const { data: booking } = await supabase
    .from("bookings")
    .select(
      "check_in, check_out, total_amount, balance_due, guest:guests(id, name, email), room:rooms(name)",
    )
    .eq("id", invoice.booking_id)
    .single();

  if (!booking) return { error: "Booking not found" };

  // Fetch lodge info
  const { data: lodge } = await supabase
    .from("lodges")
    .select("name, email, phone, location")
    .eq("id", result.lodgeId)
    .single();

  if (!lodge) return { error: "Lodge not found" };

  const guest = booking.guest as any;
  const room = booking.room as any;

  // Calculate total payments (total - balance_due)
  const totalPayments = booking.total_amount - booking.balance_due;

  const html = buildInvoiceEmailHtml({
    lodgeName: lodge.name,
    lodgeLocation: lodge.location,
    lodgePhone: lodge.phone,
    lodgeEmail: lodge.email,
    guestName: guest.name,
    invoiceNumber: invoice.number,
    checkIn: booking.check_in,
    checkOut: booking.check_out,
    roomName: room?.name ?? null,
    totalAmount: booking.total_amount,
    totalPayments,
    balanceDue: booking.balance_due,
  });

  const sendResult = await sendEmail({
    to: toEmail,
    subject: `Invoice ${invoice.number} — ${lodge.name}`,
    html,
    replyTo: lodge.email ?? undefined,
  });

  if (!sendResult.success) {
    return { error: sendResult.error ?? "Email send failed" };
  }

  // Update sent_at
  await supabase
    .from("invoices")
    .update({ sent_at: new Date().toISOString() })
    .eq("id", invoiceId);

  // Log to email_logs
  await supabase.from("email_logs").insert({
    lodge_id: result.lodgeId,
    guest_id: guest.id ?? null,
    booking_id: invoice.booking_id,
    template_id: null,
    to_email: toEmail,
    subject: `Invoice ${invoice.number} — ${lodge.name}`,
    status: "sent",
  });

  revalidatePath(`/bookings/${invoice.booking_id}`);
  return { success: true };
}
