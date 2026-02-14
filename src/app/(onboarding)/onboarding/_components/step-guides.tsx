"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertBanner } from "@/components/ui/alert-banner";
import { saveGuides } from "@/lib/actions/onboarding";
import { guidesStepSchema, type GuidesStepInput } from "@/lib/validations/onboarding";
import type { Guide } from "@/types/database";

const SPECIALTY_SUGGESTIONS = [
  "Dry Fly",
  "Nymphing",
  "Streamers",
  "Euro Nymphing",
  "Spey Casting",
  "Saltwater",
  "Bass",
  "Float Trips",
  "Wade Trips",
];

const PAY_TYPES = [
  { value: "", label: "Not set" },
  { value: "flat", label: "Flat rate" },
  { value: "percentage", label: "Percentage of Booking Revenue" },
];

interface StepGuidesProps {
  lodgeId: string;
  initialGuides: Guide[];
  onNext: () => void;
}

export function StepGuides({ initialGuides, onNext }: StepGuidesProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<GuidesStepInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(guidesStepSchema) as any,
    defaultValues: {
      guides:
        initialGuides.length > 0
          ? initialGuides.map((g) => ({
              name: g.name,
              bio: g.bio || "",
              specialties: g.specialties,
              pay_rate: g.pay_rate,
              pay_type: g.pay_type,
            }))
          : [
              {
                name: "",
                bio: "",
                specialties: [],
                pay_rate: null,
                pay_type: null,
              },
            ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "guides",
  });

  async function onSubmit(data: GuidesStepInput) {
    setError(null);
    const result = await saveGuides(data);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onNext();
  }

  function addSpecialty(index: number, specialty: string) {
    const current = watch(`guides.${index}.specialties`) || [];
    if (!current.includes(specialty)) {
      setValue(`guides.${index}.specialties`, [...current, specialty]);
    }
  }

  function removeSpecialty(index: number, specialty: string) {
    const current = watch(`guides.${index}.specialties`) || [];
    setValue(
      `guides.${index}.specialties`,
      current.filter((s) => s !== specialty),
    );
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary">
        Guides
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Add your guide team. They&apos;ll be assignable to bookings.
      </p>

      {error && (
        <AlertBanner variant="danger" className="mt-4">
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
        {fields.map((field, index) => {
          const specialties = watch(`guides.${index}.specialties`) || [];
          return (
            <Card key={field.id} padding="md">
              <div className="mb-4 flex items-center justify-between">
                <span className="small-caps text-xs tracking-wider text-text-secondary">
                  Guide {index + 1}
                </span>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-river-rock transition-colors hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <Input
                  label="Name"
                  placeholder="e.g. Jake Simmons"
                  error={errors.guides?.[index]?.name?.message}
                  {...register(`guides.${index}.name`)}
                />

                <Textarea
                  label="Bio"
                  placeholder="A short bio..."
                  error={errors.guides?.[index]?.bio?.message}
                  {...register(`guides.${index}.bio`)}
                />

                {/* Specialties */}
                <div>
                  <label className="small-caps mb-2 block text-sm font-medium text-text-secondary">
                    Specialties
                  </label>

                  {/* Current specialties as pills */}
                  {specialties.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {specialties.map((s) => (
                        <span
                          key={s}
                          className="small-caps inline-flex items-center gap-1 rounded-[2px] border border-aged-gold/30 bg-aged-gold/10 px-2 py-0.5 text-xs tracking-wider text-aged-gold"
                        >
                          {s}
                          <button
                            type="button"
                            onClick={() => removeSpecialty(index, s)}
                            className="hover:text-danger"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Suggested specialties */}
                  <div className="flex flex-wrap gap-1.5">
                    {SPECIALTY_SUGGESTIONS.filter(
                      (s) => !specialties.includes(s),
                    ).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => addSpecialty(index, s)}
                        className="small-caps rounded-[2px] border border-river-rock/20 px-2 py-0.5 text-xs tracking-wider text-river-rock transition-colors hover:border-aged-gold hover:text-aged-gold"
                      >
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Pay Rate"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="Optional"
                    error={errors.guides?.[index]?.pay_rate?.message}
                    {...register(`guides.${index}.pay_rate`)}
                  />
                  <Select
                    label="Pay Type"
                    options={PAY_TYPES}
                    error={errors.guides?.[index]?.pay_type?.message}
                    {...register(`guides.${index}.pay_type`)}
                  />
                </div>
              </div>
            </Card>
          );
        })}

        <button
          type="button"
          onClick={() =>
            append({
              name: "",
              bio: "",
              specialties: [],
              pay_rate: null,
              pay_type: null,
            })
          }
          className="flex w-full items-center justify-center gap-2 rounded-[2px] border border-dashed border-river-rock/30 py-3 text-sm text-river-rock transition-colors hover:border-aged-gold hover:text-aged-gold"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          <span className="small-caps tracking-wider">Add Guide</span>
        </button>

        <div className="flex justify-end pt-4">
          <Button type="submit" loading={isSubmitting}>
            Save &amp; Continue
          </Button>
        </div>
      </form>
    </div>
  );
}
