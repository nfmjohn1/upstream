"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  emailTemplateSchema,
  manualSendSchema,
  testSendSchema,
  type EmailTemplateInput,
  type ManualSendInput,
  type TestSendInput,
} from "@/lib/validations/email";
import { sendEmail } from "@/lib/email/resend";
import {
  replaceMergeTags,
  buildMergeTagContext,
  SAMPLE_MERGE_CONTEXT,
} from "@/lib/email/merge-tags";
import { getTemplateById } from "@/lib/queries/email";
import { sendLifecycleEmailDirect } from "@/lib/email/send-lifecycle";
import { DEFAULT_TEMPLATES } from "@/lib/email/templates";
import type { EmailTriggerEvent } from "@/types/database";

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
// Template CRUD
// ---------------------------------------------------------------------------

export async function seedDefaultTemplates(): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();

  // Check if templates already exist for this lodge
  const { count } = await supabase
    .from("email_templates")
    .select("id", { count: "exact", head: true })
    .eq("lodge_id", result.lodgeId);

  if (count && count > 0) {
    return { success: true }; // Already seeded
  }

  // Insert all defaults
  const rows = DEFAULT_TEMPLATES.map((t) => ({
    lodge_id: result.lodgeId,
    name: t.name,
    subject: t.subject,
    body_html: t.bodyHtml,
    trigger_event: t.triggerEvent,
    active: true,
  }));

  const { error } = await supabase.from("email_templates").insert(rows);

  if (error) return { error: error.message };

  revalidatePath("/communications");
  return { success: true };
}

export async function updateTemplate(
  id: string,
  data: EmailTemplateInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = emailTemplateSchema.safeParse(data);
  if (!validated.success) {
    return {
      error: validated.error.issues[0]?.message ?? "Invalid template data",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("email_templates")
    .update({
      name: validated.data.name,
      subject: validated.data.subject,
      body_html: validated.data.body_html,
      trigger_event: validated.data.trigger_event,
      active: validated.data.active,
    })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/communications");
  return { success: true };
}

export async function toggleTemplateActive(
  id: string,
  active: boolean,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();
  const { error } = await supabase
    .from("email_templates")
    .update({ active })
    .eq("id", id)
    .eq("lodge_id", result.lodgeId);

  if (error) return { error: error.message };

  revalidatePath("/communications");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Lifecycle email (server action wrapper)
// ---------------------------------------------------------------------------

export async function sendLifecycleEmail(opts: {
  bookingId: string;
  triggerEvent: EmailTriggerEvent;
}): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const supabase = await createClient();
  const sendResult = await sendLifecycleEmailDirect({
    supabase,
    bookingId: opts.bookingId,
    lodgeId: result.lodgeId,
    triggerEvent: opts.triggerEvent,
  });

  if (!sendResult.success) {
    return { error: sendResult.error ?? "Email send failed" };
  }

  revalidatePath(`/bookings/${opts.bookingId}`);
  return { success: true };
}

// ---------------------------------------------------------------------------
// Manual send (admin picks a template for a booking)
// ---------------------------------------------------------------------------

export async function sendManualEmail(
  data: ManualSendInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = manualSendSchema.safeParse(data);
  if (!validated.success) {
    return {
      error: validated.error.issues[0]?.message ?? "Invalid data",
    };
  }

  const supabase = await createClient();
  const d = validated.data;

  // Get the template
  const template = await getTemplateById(supabase, d.template_id);
  if (!template) return { error: "Template not found" };

  // Fetch booking with joins
  const { data: booking } = await supabase
    .from("bookings")
    .select(
      "id, lodge_id, guest_id, check_in, check_out, party_size, total_amount, deposit_amount, balance_due, portal_token, guest:guests(id, name, email), room:rooms(name), package:packages(name)",
    )
    .eq("id", d.booking_id)
    .eq("lodge_id", result.lodgeId)
    .single();

  if (!booking) return { error: "Booking not found" };

  // Lodge info
  const { data: lodge } = await supabase
    .from("lodges")
    .select("name, phone, email, location")
    .eq("id", result.lodgeId)
    .single();

  if (!lodge) return { error: "Lodge not found" };

  // Guide names
  const { data: guideRows } = await supabase
    .from("booking_guides")
    .select("guide:guides(name)")
    .eq("booking_id", d.booking_id);

  const guideNames = [
    ...new Set(
      (guideRows ?? [])
        .map((r: any) => r.guide?.name)
        .filter(Boolean) as string[],
    ),
  ];

  const guest = booking.guest as any;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://upstream.app";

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

  const subject = replaceMergeTags(template.subject, context);
  const html = replaceMergeTags(template.body_html, context);

  const sendResult = await sendEmail({
    to: d.to_email,
    subject,
    html,
    replyTo: lodge.email ?? undefined,
  });

  // Log
  await supabase.from("email_logs").insert({
    lodge_id: result.lodgeId,
    guest_id: guest.id,
    booking_id: d.booking_id,
    template_id: template.id,
    to_email: d.to_email,
    subject,
    status: sendResult.success ? "sent" : "failed",
  });

  revalidatePath(`/bookings/${d.booking_id}`);
  revalidatePath("/communications/logs");

  if (!sendResult.success) {
    return { error: sendResult.error ?? "Email send failed" };
  }

  return { success: true };
}

// ---------------------------------------------------------------------------
// Test send (preview with sample data)
// ---------------------------------------------------------------------------

export async function sendTestEmail(
  data: TestSendInput,
): Promise<ActionResult> {
  const result = await getLodgeId();
  if ("error" in result) return result;

  const validated = testSendSchema.safeParse(data);
  if (!validated.success) {
    return {
      error: validated.error.issues[0]?.message ?? "Invalid data",
    };
  }

  const supabase = await createClient();
  const template = await getTemplateById(supabase, validated.data.template_id);
  if (!template) return { error: "Template not found" };

  const subject = replaceMergeTags(template.subject, SAMPLE_MERGE_CONTEXT);
  const html = replaceMergeTags(template.body_html, SAMPLE_MERGE_CONTEXT);

  const sendResult = await sendEmail({
    to: validated.data.to_email,
    subject: `[TEST] ${subject}`,
    html,
  });

  if (!sendResult.success) {
    return { error: sendResult.error ?? "Test send failed" };
  }

  return { success: true };
}
