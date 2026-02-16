"use client";

import { useState, useRef } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { recordDocument } from "@/lib/actions/portal";
import type { GuestDocument, DocumentType } from "@/types/database";

interface DocumentUploadSectionProps {
  token: string;
  documents: GuestDocument[];
  onDocumentAdded: (doc: GuestDocument) => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const docTypeLabels: Record<string, string> = {
  license: "Fishing License",
  passport: "Passport / ID",
  other: "Other Document",
};

export function DocumentUploadSection({
  token,
  documents,
  onDocumentAdded,
}: DocumentUploadSectionProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docType, setDocType] = useState<"license" | "passport" | "other">(
    "license",
  );
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please upload an image (JPEG, PNG, WebP) or PDF file.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("File must be under 10MB.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // Get signed upload URL
      const urlRes = await fetch("/api/portal/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          filename: file.name,
          contentType: file.type,
        }),
      });

      if (!urlRes.ok) {
        throw new Error("Failed to get upload URL");
      }

      const { uploadUrl, filePath, publicUrl } = await urlRes.json();

      // Upload directly to Supabase Storage
      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error("Upload failed");
      }

      // Record document in database
      const result = await recordDocument(token, {
        type: docType,
        name: `${docTypeLabels[docType]} — ${file.name}`,
        file_url: publicUrl,
      });

      if (result.success && result.document) {
        onDocumentAdded(result.document);
      } else {
        throw new Error(result.error ?? "Failed to record document");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      // Reset file input
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6">
      <ScrollReveal>
        <p className="small-caps text-sm tracking-widest text-aged-gold">
          Documents
        </p>
        <h2 className="mt-4 font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Upload Your Documents
        </h2>
        <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-text-secondary">
          Upload your fishing license, ID, or any other required documents.
          Accepted formats: JPEG, PNG, WebP, or PDF (max 10MB).
        </p>
      </ScrollReveal>

      {/* Existing documents */}
      {documents.length > 0 && (
        <ScrollReveal delay={100}>
          <div className="mt-8 space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-3 rounded-sm border border-river-rock/15 bg-white/50 px-4 py-3"
              >
                <FileText
                  className="h-4 w-4 shrink-0 text-aged-gold"
                  strokeWidth={1.5}
                />
                <span className="min-w-0 flex-1 truncate font-body text-sm text-text-primary">
                  {doc.name}
                </span>
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-success"
                  strokeWidth={1.5}
                />
              </div>
            ))}
          </div>
        </ScrollReveal>
      )}

      {/* Upload form */}
      <ScrollReveal delay={documents.length > 0 ? 200 : 100}>
        <div className="mt-8 rounded-sm border border-dashed border-river-rock/25 bg-white/30 p-8 text-center">
          <Upload
            className="mx-auto h-8 w-8 text-river-rock/40"
            strokeWidth={1.5}
          />

          <p className="mt-4 font-body text-sm text-text-secondary">
            Select a document type and choose a file to upload
          </p>

          <div className="mx-auto mt-4 flex max-w-sm flex-col items-center gap-3 sm:flex-row">
            <Select
              value={docType}
              onChange={(e) =>
                setDocType(
                  e.target.value as "license" | "passport" | "other",
                )
              }
              className="w-full sm:w-48"
              options={[
                { value: "license", label: "Fishing License" },
                { value: "passport", label: "Passport / ID" },
                { value: "other", label: "Other" },
              ]}
            />

            <label className="relative">
              <Button
                variant="secondary"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? "Uploading..." : "Choose File"}
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>

          {error && (
            <div className="mt-4 flex items-center justify-center gap-2 text-danger">
              <AlertCircle className="h-4 w-4" strokeWidth={1.5} />
              <p className="font-body text-sm">{error}</p>
            </div>
          )}
        </div>
      </ScrollReveal>
    </div>
  );
}
