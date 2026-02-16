import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  EmailTemplate,
  EmailTriggerEvent,
} from "@/types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface EmailTemplateListItem {
  id: string;
  name: string;
  subject: string;
  trigger_event: EmailTriggerEvent | null;
  active: boolean;
  created_at: string;
}

export interface EmailLogListItem {
  id: string;
  to_email: string;
  subject: string;
  status: string;
  sent_at: string;
  guest_name: string | null;
  booking_id: string | null;
  booking_check_in: string | null;
  template_name: string | null;
}

// ---------------------------------------------------------------------------
// Template queries
// ---------------------------------------------------------------------------

export async function getTemplatesByLodge(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<EmailTemplateListItem[]> {
  const { data, error } = await supabase
    .from("email_templates")
    .select("id, name, subject, trigger_event, active, created_at")
    .eq("lodge_id", lodgeId)
    .order("created_at");

  if (error) {
    console.error("[email] getTemplatesByLodge:", error);
    return [];
  }

  return (data ?? []) as EmailTemplateListItem[];
}

export async function getTemplateById(
  supabase: SupabaseClient,
  templateId: string,
): Promise<EmailTemplate | null> {
  const { data, error } = await supabase
    .from("email_templates")
    .select("*")
    .eq("id", templateId)
    .single();

  if (error || !data) return null;
  return data as EmailTemplate;
}

export async function getActiveTemplateByTrigger(
  supabase: SupabaseClient,
  lodgeId: string,
  triggerEvent: EmailTriggerEvent,
): Promise<EmailTemplate | null> {
  const { data, error } = await supabase
    .from("email_templates")
    .select("*")
    .eq("lodge_id", lodgeId)
    .eq("trigger_event", triggerEvent)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return data as EmailTemplate;
}

// ---------------------------------------------------------------------------
// Log queries
// ---------------------------------------------------------------------------

export async function getEmailLogsByLodge(
  supabase: SupabaseClient,
  lodgeId: string,
  opts?: { limit?: number; status?: string },
): Promise<EmailLogListItem[]> {
  let query = supabase
    .from("email_logs")
    .select(
      "id, to_email, subject, status, sent_at, booking_id, guest:guests(name), template:email_templates(name), booking:bookings(check_in)",
    )
    .eq("lodge_id", lodgeId)
    .order("sent_at", { ascending: false })
    .limit(opts?.limit ?? 200);

  if (opts?.status) {
    query = query.eq("status", opts.status);
  }

  const { data, error } = await query;

  if (error) {
    console.error("[email] getEmailLogsByLodge:", error);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    to_email: row.to_email,
    subject: row.subject,
    status: row.status,
    sent_at: row.sent_at,
    guest_name: row.guest?.name ?? null,
    booking_id: row.booking_id,
    booking_check_in: row.booking?.check_in ?? null,
    template_name: row.template?.name ?? null,
  }));
}

export async function getEmailLogsByBooking(
  supabase: SupabaseClient,
  bookingId: string,
): Promise<EmailLogListItem[]> {
  const { data, error } = await supabase
    .from("email_logs")
    .select(
      "id, to_email, subject, status, sent_at, booking_id, guest:guests(name), template:email_templates(name)",
    )
    .eq("booking_id", bookingId)
    .order("sent_at", { ascending: false });

  if (error) {
    console.error("[email] getEmailLogsByBooking:", error);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    to_email: row.to_email,
    subject: row.subject,
    status: row.status,
    sent_at: row.sent_at,
    guest_name: row.guest?.name ?? null,
    booking_id: row.booking_id,
    booking_check_in: null,
    template_name: row.template?.name ?? null,
  }));
}
