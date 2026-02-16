"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { createClient } from "@/lib/supabase/server";
import { questionnaireSchema } from "@/lib/validations/portal";
import type { QuestionnaireInput } from "@/lib/validations/portal";
import type { GuestDocument } from "@/types/database";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface ActionResult {
  success: boolean;
  error?: string;
}

async function getBookingByToken(token: string) {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("bookings")
    .select("id, lodge_id, guest_id, status")
    .eq("portal_token", token)
    .single();
  return data;
}

// ---------------------------------------------------------------------------
// Generate Portal Token (Admin-side — requires auth)
// ---------------------------------------------------------------------------

export async function generatePortalToken(
  bookingId: string,
): Promise<ActionResult & { token?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const token = crypto.randomUUID();

  const { error } = await supabase
    .from("bookings")
    .update({ portal_token: token })
    .eq("id", bookingId);

  if (error) return { success: false, error: error.message };

  return { success: true, token };
}

// ---------------------------------------------------------------------------
// Submit Pre-Trip Questionnaire (Guest-side — no auth)
// ---------------------------------------------------------------------------

export async function submitQuestionnaire(
  token: string,
  data: QuestionnaireInput,
): Promise<ActionResult> {
  const booking = await getBookingByToken(token);
  if (!booking) return { success: false, error: "Invalid portal token" };

  const validated = questionnaireSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("guests")
    .update({
      skill_level: validated.data.skill_level ?? null,
      dietary: validated.data.dietary || null,
      allergies: validated.data.allergies || null,
      gear_needs: validated.data.gear_needs || null,
      emergency_contact: validated.data.emergency_contact || null,
      emergency_phone: validated.data.emergency_phone || null,
    })
    .eq("id", booking.guest_id);

  if (error) return { success: false, error: error.message };

  return { success: true };
}

// ---------------------------------------------------------------------------
// Submit Waiver / E-Signature (Guest-side — no auth)
// ---------------------------------------------------------------------------

export async function submitWaiver(
  token: string,
  signatureBase64: string,
): Promise<ActionResult & { document?: GuestDocument }> {
  const booking = await getBookingByToken(token);
  if (!booking) return { success: false, error: "Invalid portal token" };

  const supabase = createAdminClient();

  // Decode base64 data URL to buffer
  const base64Data = signatureBase64.replace(/^data:image\/\w+;base64,/, "");
  const buffer = Buffer.from(base64Data, "base64");

  const timestamp = Date.now();
  const filePath = `${booking.lodge_id}/${booking.guest_id}/waivers/${booking.id}_${timestamp}.png`;

  // Upload signature image to storage
  const { error: uploadError } = await supabase.storage
    .from("guest-documents")
    .upload(filePath, buffer, {
      contentType: "image/png",
      upsert: false,
    });

  if (uploadError) {
    return { success: false, error: `Upload failed: ${uploadError.message}` };
  }

  // Get public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from("guest-documents").getPublicUrl(filePath);

  // Insert record
  const signedAt = new Date().toISOString();
  const { data: doc, error: insertError } = await supabase
    .from("guest_documents")
    .insert({
      guest_id: booking.guest_id,
      lodge_id: booking.lodge_id,
      booking_id: booking.id,
      type: "waiver",
      name: "Liability Waiver & Release",
      file_url: publicUrl,
      signed_at: signedAt,
    })
    .select()
    .single();

  if (insertError) {
    return { success: false, error: insertError.message };
  }

  return { success: true, document: doc as GuestDocument };
}

// ---------------------------------------------------------------------------
// Record Uploaded Document (Guest-side — no auth)
// ---------------------------------------------------------------------------

export async function recordDocument(
  token: string,
  input: { type: "license" | "passport" | "other"; name: string; file_url: string },
): Promise<ActionResult & { document?: GuestDocument }> {
  const booking = await getBookingByToken(token);
  if (!booking) return { success: false, error: "Invalid portal token" };

  const supabase = createAdminClient();

  const { data: doc, error } = await supabase
    .from("guest_documents")
    .insert({
      guest_id: booking.guest_id,
      lodge_id: booking.lodge_id,
      booking_id: booking.id,
      type: input.type,
      name: input.name,
      file_url: input.file_url,
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  return { success: true, document: doc as GuestDocument };
}
