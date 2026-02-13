"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertBanner } from "@/components/ui/alert-banner";
import { saveTripTypes } from "@/lib/actions/onboarding";
import {
  tripTypesStepSchema,
  type TripTypesStepInput,
} from "@/lib/validations/onboarding";
import type { TripType } from "@/types/database";

const DURATION_OPTIONS = [
  { value: "half_day", label: "Half Day (4 hrs)" },
  { value: "full_day", label: "Full Day (8 hrs)" },
  { value: "multi_day", label: "Multi-Day" },
];

interface StepTripsProps {
  lodgeId: string;
  initialTripTypes: TripType[];
  onNext: () => void;
}

export function StepTrips({ initialTripTypes, onNext }: StepTripsProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TripTypesStepInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(tripTypesStepSchema) as any,
    defaultValues: {
      trip_types:
        initialTripTypes.length > 0
          ? initialTripTypes.map((t) => ({
              name: t.name,
              duration: t.duration,
              description: t.description || "",
              base_rate: t.base_rate,
            }))
          : [
              {
                name: "",
                duration: "full_day",
                description: "",
                base_rate: 0,
              },
            ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "trip_types",
  });

  async function onSubmit(data: TripTypesStepInput) {
    setError(null);
    const result = await saveTripTypes(data);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onNext();
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary">
        Trip Types
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Define the types of guided trips you offer.
      </p>

      {error && (
        <AlertBanner variant="danger" className="mt-4">
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
        {fields.map((field, index) => (
          <Card key={field.id} padding="md">
            <div className="mb-4 flex items-center justify-between">
              <span className="small-caps text-xs tracking-wider text-text-secondary">
                Trip Type {index + 1}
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
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Name"
                  placeholder="e.g. Full Day Float Trip"
                  error={errors.trip_types?.[index]?.name?.message}
                  {...register(`trip_types.${index}.name`)}
                />
                <Select
                  label="Duration"
                  options={DURATION_OPTIONS}
                  error={errors.trip_types?.[index]?.duration?.message}
                  {...register(`trip_types.${index}.duration`)}
                />
              </div>

              <Input
                label="Base Rate"
                type="number"
                min={0}
                step={1}
                placeholder="0"
                error={errors.trip_types?.[index]?.base_rate?.message}
                {...register(`trip_types.${index}.base_rate`)}
              />

              <Textarea
                label="Description"
                placeholder="What does this trip include?"
                error={errors.trip_types?.[index]?.description?.message}
                {...register(`trip_types.${index}.description`)}
              />
            </div>
          </Card>
        ))}

        <button
          type="button"
          onClick={() =>
            append({
              name: "",
              duration: "full_day",
              description: "",
              base_rate: 0,
            })
          }
          className="flex w-full items-center justify-center gap-2 rounded-[2px] border border-dashed border-river-rock/30 py-3 text-sm text-river-rock transition-colors hover:border-aged-gold hover:text-aged-gold"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          <span className="small-caps tracking-wider">Add Trip Type</span>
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
