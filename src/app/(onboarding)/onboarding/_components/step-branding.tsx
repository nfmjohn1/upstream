"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Palette } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertBanner } from "@/components/ui/alert-banner";
import { completeOnboarding } from "@/lib/actions/onboarding";
import type { Lodge } from "@/types/database";

const COLOR_OPTIONS = [
  { value: "#c4a265", label: "Aged Gold", description: "Classic warmth" },
  { value: "#b87333", label: "Copper", description: "Rich patina" },
  { value: "#4a7c8e", label: "River Blue", description: "Cool waters" },
  { value: "#3d5a4a", label: "Forest Green", description: "Deep timber" },
];

interface StepBrandingProps {
  lodge: Lodge;
}

export function StepBranding({ lodge }: StepBrandingProps) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState(
    lodge.accent_color || "#c4a265",
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleComplete() {
    setError(null);
    setLoading(true);

    const result = await completeOnboarding({ accent_color: selectedColor });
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
        Choose your lodge&apos;s accent color. You can upload a logo later in
        Settings.
      </p>

      {error && (
        <AlertBanner variant="danger" className="mt-4">
          {error}
        </AlertBanner>
      )}

      <Card padding="lg" className="mt-8">
        {/* Logo placeholder */}
        <div className="mb-8">
          <label className="small-caps mb-3 block text-sm font-medium text-text-secondary">
            Lodge Logo
          </label>
          <div className="flex items-center gap-4 rounded-[2px] border border-dashed border-river-rock/30 px-6 py-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-[2px] bg-river-rock/10">
              <Palette className="h-6 w-6 text-river-rock" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-sm text-text-primary">
                Logo upload coming soon
              </p>
              <p className="text-xs text-text-secondary">
                You&apos;ll be able to upload your logo from Settings &rarr;
                Branding
              </p>
            </div>
          </div>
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
