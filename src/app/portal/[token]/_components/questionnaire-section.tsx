"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import {
  questionnaireSchema,
  type QuestionnaireInput,
} from "@/lib/validations/portal";
import { submitQuestionnaire } from "@/lib/actions/portal";
import type { Guest } from "@/types/database";

interface QuestionnaireSectionProps {
  token: string;
  guest: Guest;
  completed: boolean;
  onCompleted: () => void;
}

export function QuestionnaireSection({
  token,
  guest,
  completed,
  onCompleted,
}: QuestionnaireSectionProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(completed);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuestionnaireInput>({
    resolver: zodResolver(questionnaireSchema) as any,
    defaultValues: {
      skill_level: guest.skill_level ?? undefined,
      dietary: guest.dietary ?? "",
      allergies: guest.allergies ?? "",
      gear_needs: guest.gear_needs ?? "",
      emergency_contact: guest.emergency_contact ?? "",
      emergency_phone: guest.emergency_phone ?? "",
    },
  });

  const onSubmit = async (data: QuestionnaireInput) => {
    setSubmitting(true);
    setError(null);

    const result = await submitQuestionnaire(token, data);

    if (result.success) {
      setSubmitted(true);
      onCompleted();
    } else {
      setError(result.error ?? "Something went wrong");
    }

    setSubmitting(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-6">
      <ScrollReveal>
        <p className="small-caps text-sm tracking-widest text-aged-gold">
          Pre-Trip Information
        </p>
        <h2 className="mt-4 font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Help Us Prepare for You
        </h2>
        <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-text-secondary">
          Share your preferences and any special needs so we can tailor your
          experience. This information helps our guides and kitchen staff prepare
          for your arrival.
        </p>
      </ScrollReveal>

      {submitted ? (
        <ScrollReveal delay={100}>
          <div className="mt-10 flex flex-col items-center rounded-sm border border-success/20 bg-success/5 px-6 py-10 text-center">
            <CheckCircle2
              className="h-10 w-10 text-success"
              strokeWidth={1.5}
            />
            <p className="mt-4 font-display text-lg font-bold text-text-primary">
              Information Received
            </p>
            <p className="mt-2 font-body text-sm text-text-secondary">
              Thank you! Your preferences have been saved. You can update them
              anytime before your trip.
            </p>
            <Button
              variant="secondary"
              className="mt-6"
              onClick={() => setSubmitted(false)}
            >
              Update Information
            </Button>
          </div>
        </ScrollReveal>
      ) : (
        <ScrollReveal delay={100}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-10 space-y-8"
          >
            {/* Fishing Experience */}
            <div>
              <Select
                {...register("skill_level")}
                label="Fly Fishing Experience"
                placeholder="Select experience level"
                options={[
                  { value: "beginner", label: "Beginner — New to fly fishing" },
                  { value: "intermediate", label: "Intermediate — Comfortable with basics" },
                  { value: "advanced", label: "Advanced — Experienced angler" },
                  { value: "expert", label: "Expert — Guide-level skills" },
                ]}
              />
            </div>

            {/* Dietary & Allergies side by side */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="small-caps text-xs tracking-widest text-text-secondary">
                  Dietary Preferences
                </label>
                <Textarea
                  {...register("dietary")}
                  placeholder="Vegetarian, gluten-free, etc."
                  rows={3}
                  className="mt-2"
                />
              </div>
              <div>
                <label className="small-caps text-xs tracking-widest text-text-secondary">
                  Allergies
                </label>
                <Textarea
                  {...register("allergies")}
                  placeholder="Nut allergy, shellfish, etc."
                  rows={3}
                  className="mt-2"
                />
              </div>
            </div>

            {/* Gear Needs */}
            <div>
              <label className="small-caps text-xs tracking-widest text-text-secondary">
                Gear Needs
              </label>
              <Textarea
                {...register("gear_needs")}
                placeholder="Bringing your own gear? Need rentals? Wader size, rod preferences, etc."
                rows={3}
                className="mt-2"
              />
            </div>

            {/* Emergency Contact */}
            <div>
              <p className="small-caps text-xs tracking-widest text-text-secondary">
                Emergency Contact
              </p>
              <div className="mt-2 grid gap-4 sm:grid-cols-2">
                <Input
                  {...register("emergency_contact")}
                  placeholder="Contact name"
                />
                <Input
                  {...register("emergency_phone")}
                  placeholder="Phone number"
                  type="tel"
                />
              </div>
            </div>

            {error && (
              <p className="font-body text-sm text-danger">{error}</p>
            )}

            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save Information"}
            </Button>
          </form>
        </ScrollReveal>
      )}
    </div>
  );
}
