"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ImagePlus, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertBanner } from "@/components/ui/alert-banner";
import { completeOnboarding } from "@/lib/actions/onboarding";
import { createClient } from "@/lib/supabase/client";
import type { Lodge } from "@/types/database";

const COLOR_OPTIONS = [
  { value: "#c4a265", label: "Aged Gold", description: "Classic warmth" },
  { value: "#b87333", label: "Copper", description: "Rich patina" },
  { value: "#4a7c8e", label: "River Blue", description: "Cool waters" },
  { value: "#3d5a4a", label: "Forest Green", description: "Deep timber" },
];

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/svg+xml", "image/webp"];
const MAX_SIZE_MB = 2;

interface StepBrandingProps {
  lodge: Lodge;
}

export function StepBranding({ lodge }: StepBrandingProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedColor, setSelectedColor] = useState(
    lodge.accent_color || "#c4a265",
  );
  const [logoUrl, setLogoUrl] = useState<string | null>(lodge.logo_url || null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please upload a PNG, JPG, SVG, or WebP image.");
      return;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File must be under ${MAX_SIZE_MB}MB.`);
      return;
    }

    setError(null);
    setUploading(true);

    const ext = file.name.split(".").pop() || "png";
    const path = `${lodge.id}/logo.${ext}`;
    const supabase = createClient();

    const { error: uploadError } = await supabase.storage
      .from("lodge-assets")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("lodge-assets")
      .getPublicUrl(path);

    setLogoUrl(urlData.publicUrl);
    setUploading(false);

    // Reset file input so the same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleRemoveLogo() {
    setLogoUrl(null);
  }

  async function handleComplete() {
    setError(null);
    setLoading(true);

    const result = await completeOnboarding({
      accent_color: selectedColor,
      logo_url: logoUrl,
    });
    if ("error" in result) {
      setError(result.error);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary">
        Branding
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Upload your lodge logo and choose an accent color.
      </p>

      {error && (
        <AlertBanner variant="danger" className="mt-4">
          {error}
        </AlertBanner>
      )}

      <Card padding="lg" className="mt-8">
        {/* Logo upload */}
        <div className="mb-8">
          <label className="small-caps mb-3 block text-sm font-medium text-text-secondary">
            Lodge Logo
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={handleFileChange}
            className="hidden"
          />

          {logoUrl ? (
            <div className="flex items-center gap-4 rounded-[2px] border border-river-rock/20 px-6 py-4">
              <img
                src={logoUrl}
                alt="Lodge logo"
                className="h-16 w-16 rounded-[2px] object-contain"
              />
              <div className="flex-1">
                <p className="text-sm text-text-primary">Logo uploaded</p>
                <p className="text-xs text-text-secondary">
                  Click below to replace or remove
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="small-caps rounded-[2px] border border-river-rock/20 px-3 py-1.5 text-xs tracking-wider text-text-secondary transition-colors hover:border-aged-gold hover:text-aged-gold"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="rounded-[2px] border border-river-rock/20 p-1.5 text-river-rock transition-colors hover:border-danger hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex w-full items-center gap-4 rounded-[2px] border border-dashed border-river-rock/30 px-6 py-8 transition-colors hover:border-aged-gold"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-[2px] bg-river-rock/10">
                {uploading ? (
                  <Loader2
                    className="h-6 w-6 animate-spin text-aged-gold"
                    strokeWidth={1.5}
                  />
                ) : (
                  <ImagePlus
                    className="h-6 w-6 text-river-rock"
                    strokeWidth={1.5}
                  />
                )}
              </div>
              <div className="text-left">
                <p className="text-sm text-text-primary">
                  {uploading ? "Uploading..." : "Click to upload your logo"}
                </p>
                <p className="text-xs text-text-secondary">
                  PNG, JPG, SVG, or WebP &middot; Max {MAX_SIZE_MB}MB
                </p>
              </div>
            </button>
          )}
        </div>

        {/* Color selection */}
        <div>
          <label className="small-caps mb-3 block text-sm font-medium text-text-secondary">
            Accent Color
          </label>
          <div className="grid grid-cols-2 gap-3">
            {COLOR_OPTIONS.map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => setSelectedColor(color.value)}
                className={cn(
                  "flex items-center gap-3 rounded-[2px] border px-4 py-3 transition-all duration-200",
                  selectedColor === color.value
                    ? "border-aged-gold bg-aged-gold/5"
                    : "border-river-rock/20 hover:border-river-rock/40",
                )}
              >
                {/* Color swatch */}
                <div
                  className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: color.value }}
                >
                  {selectedColor === color.value && (
                    <Check className="h-4 w-4 text-white" strokeWidth={2.5} />
                  )}
                </div>
                <div className="text-left">
                  <span className="small-caps block text-xs tracking-wider text-text-primary">
                    {color.label}
                  </span>
                  <span className="text-[10px] text-text-secondary">
                    {color.description}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Preview bar */}
        <div className="mt-6 overflow-hidden rounded-[2px] border border-river-rock/20">
          <div className="flex items-center gap-3 px-4 py-3" style={{ backgroundColor: selectedColor }}>
            {logoUrl && (
              <img
                src={logoUrl}
                alt=""
                className="h-6 w-6 rounded-[2px] object-contain"
              />
            )}
            <span className="font-display text-sm font-semibold text-white">
              {lodge.name}
            </span>
          </div>
          <div className="bg-parchment px-4 py-3">
            <p className="text-xs text-text-secondary">
              Preview of your accent color in the navigation
            </p>
          </div>
        </div>
      </Card>

      <div className="mt-8 flex justify-end">
        <Button onClick={handleComplete} loading={loading} size="lg">
          Complete Setup
        </Button>
      </div>
    </div>
  );
}
