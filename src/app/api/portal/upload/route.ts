import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { token, filename, contentType } = body as {
    token: string;
    filename: string;
    contentType: string;
  };

  if (!token || !filename || !contentType) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  // Validate content type
  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ];
  if (!allowed.includes(contentType)) {
    return NextResponse.json(
      { error: "Invalid file type" },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();

  // Validate portal token
  const { data: booking } = await supabase
    .from("bookings")
    .select("id, lodge_id, guest_id")
    .eq("portal_token", token)
    .single();

  if (!booking) {
    return NextResponse.json(
      { error: "Invalid portal token" },
      { status: 403 },
    );
  }

  // Generate unique file path
  const ext = filename.split(".").pop() ?? "bin";
  const uniqueName = `${crypto.randomUUID()}.${ext}`;
  const filePath = `${booking.lodge_id}/${booking.guest_id}/documents/${uniqueName}`;

  // Create signed upload URL (valid for 10 minutes)
  const { data: signedUrl, error } = await supabase.storage
    .from("guest-documents")
    .createSignedUploadUrl(filePath);

  if (error || !signedUrl) {
    return NextResponse.json(
      { error: "Failed to create upload URL" },
      { status: 500 },
    );
  }

  // Get public URL for storage
  const {
    data: { publicUrl },
  } = supabase.storage.from("guest-documents").getPublicUrl(filePath);

  return NextResponse.json({
    uploadUrl: signedUrl.signedUrl,
    filePath,
    publicUrl,
  });
}
