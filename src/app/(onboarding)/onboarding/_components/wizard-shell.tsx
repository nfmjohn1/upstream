"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { advanceStep } from "@/lib/actions/onboarding";

import type { Lodge, Room, Guide, Water, TripType, Package } from "@/types/database";

import { StepLodge } from "./step-lodge";
import { StepRooms } from "./step-rooms";
import { StepGuides } from "./step-guides";
import { StepWaters } from "./step-waters";
import { StepTrips } from "./step-trips";
import { StepPackages } from "./step-packages";
import { StepPayment } from "./step-payment";
import { StepBranding } from "./step-branding";

const STEPS = [
  { id: 1, label: "Lodge", key: "lodge" },
  { id: 2, label: "Rooms", key: "rooms" },
  { id: 3, label: "Guides", key: "guides" },
  { id: 4, label: "Waters", key: "waters" },
  { id: 5, label: "Trips", key: "trips" },
  { id: 6, label: "Packages", key: "packages" },
  { id: 7, label: "Payment", key: "payment" },
  { id: 8, label: "Branding", key: "branding" },
] as const;

interface WizardShellProps {
  lodge: Lodge;
  currentStep: number;
  existingRooms: Room[];
  existingGuides: Guide[];
  existingWaters: Water[];
  existingTripTypes: TripType[];
  existingPackages: Package[];
}

export function WizardShell({
  lodge,
  currentStep,
  existingRooms,
  existingGuides,
  existingWaters,
  existingTripTypes,
  existingPackages,
}: WizardShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = Number(searchParams.get("step")) || currentStep || 1;

  const navigateTo = useCallback(
    (s: number) => {
      router.push(`/onboarding?step=${s}`);
    },
    [router],
  );

  const onNext = useCallback(() => {
    navigateTo(step + 1);
  }, [step, navigateTo]);

  const onBack = useCallback(() => {
    if (step > 1) navigateTo(step - 1);
  }, [step, navigateTo]);

  const onSkip = useCallback(async () => {
    // Just advance the step counter without saving data
    await advanceStep(step);
    navigateTo(step + 1);
  }, [step, navigateTo]);

  // Can skip steps 2-7 (not step 1 or 8)
  const canSkip = step >= 2 && step <= 7;

  return (
    <div>
      {/* Step Indicator */}
      <nav className="mb-10">
        <ol className="flex items-center justify-between">
          {STEPS.map((s) => {
            const isCompleted = s.id <= lodge.onboarding_step;
            const isCurrent = s.id === step;

            return (
              <li key={s.id} className="flex flex-1 flex-col items-center">
                {/* Connector line + circle */}
                <div className="flex w-full items-center">
                  {/* Left connector */}
                  {s.id > 1 && (
                    <div
                      className={cn(
                        "h-px flex-1",
                        s.id <= lodge.onboarding_step + 1
                          ? "bg-aged-gold/40"
                          : "bg-river-rock/20",
                      )}
                    />
                  )}
                  {s.id === 1 && <div className="flex-1" />}

                  {/* Circle */}
                  <button
                    onClick={() => {
                      // Allow navigating to completed steps or the next step
                      if (s.id <= lodge.onboarding_step + 1) {
                        navigateTo(s.id);
                      }
                    }}
                    disabled={s.id > lodge.onboarding_step + 1}
                    className={cn(
                      "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-medium transition-colors",
                      isCompleted && !isCurrent &&
                        "bg-midnight text-parchment",
                      isCurrent &&
                        "bg-aged-gold text-midnight ring-2 ring-aged-gold/30",
                      !isCompleted && !isCurrent &&
                        "border border-river-rock/30 bg-transparent text-river-rock",
                      s.id <= lodge.onboarding_step + 1
                        ? "cursor-pointer"
                        : "cursor-default",
                    )}
                  >
                    {isCompleted && !isCurrent ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    ) : (
                      s.id
                    )}
                  </button>

                  {/* Right connector */}
                  {s.id < STEPS.length && (
                    <div
                      className={cn(
                        "h-px flex-1",
                        s.id < lodge.onboarding_step + 1
                          ? "bg-aged-gold/40"
                          : "bg-river-rock/20",
                      )}
                    />
                  )}
                  {s.id === STEPS.length && <div className="flex-1" />}
                </div>

                {/* Label */}
                <span
                  className={cn(
                    "small-caps mt-2 text-[10px] tracking-wider",
                    isCurrent ? "text-aged-gold" : "text-river-rock",
                  )}
                >
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step Content */}
      <div className="min-h-[400px]">
        {step === 1 && <StepLodge lodge={lodge} onNext={onNext} />}
        {step === 2 && (
          <StepRooms
            lodgeId={lodge.id}
            initialRooms={existingRooms}
            onNext={onNext}
          />
        )}
        {step === 3 && (
          <StepGuides
            lodgeId={lodge.id}
            initialGuides={existingGuides}
            onNext={onNext}
          />
        )}
        {step === 4 && (
          <StepWaters
            lodgeId={lodge.id}
            initialWaters={existingWaters}
            onNext={onNext}
          />
        )}
        {step === 5 && (
          <StepTrips
            lodgeId={lodge.id}
            initialTripTypes={existingTripTypes}
            onNext={onNext}
          />
        )}
        {step === 6 && (
          <StepPackages
            lodgeId={lodge.id}
            initialPackages={existingPackages}
            onNext={onNext}
          />
        )}
        {step === 7 && <StepPayment onNext={onNext} />}
        {step === 8 && <StepBranding lodge={lodge} />}
      </div>

      {/* Bottom Navigation */}
      <div className="mt-8 flex items-center justify-between border-t border-river-rock/20 pt-6">
        <div>
          {step > 1 && (
            <Button variant="ghost" onClick={onBack}>
              Back
            </Button>
          )}
        </div>

        <div>
          {canSkip && (
            <button
              onClick={onSkip}
              className="small-caps text-xs tracking-wider text-river-rock transition-colors hover:text-aged-gold"
            >
              Skip this step
            </button>
          )}
        </div>

        {/* The "Next" / "Complete" button is inside each step component
            so it can be tied to the form submission */}
        <div className="w-24" />
      </div>
    </div>
  );
}
