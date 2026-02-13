"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertBanner } from "@/components/ui/alert-banner";
import { savePackages } from "@/lib/actions/onboarding";
import {
  packagesStepSchema,
  type PackagesStepInput,
} from "@/lib/validations/onboarding";
import type { Package } from "@/types/database";

interface StepPackagesProps {
  lodgeId: string;
  initialPackages: Package[];
  onNext: () => void;
}

export function StepPackages({ initialPackages, onNext }: StepPackagesProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PackagesStepInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(packagesStepSchema) as any,
    defaultValues: {
      packages:
        initialPackages.length > 0
          ? initialPackages.map((p) => ({
              name: p.name,
              description: p.description || "",
              includes_rooms: p.includes_rooms,
              includes_meals: p.includes_meals,
              includes_guides: p.includes_guides,
              base_rate: p.base_rate,
              nights: p.nights,
            }))
          : [
              {
                name: "",
                description: "",
                includes_rooms: true,
                includes_meals: true,
                includes_guides: true,
                base_rate: 0,
                nights: 3,
              },
            ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "packages",
  });

  async function onSubmit(data: PackagesStepInput) {
    setError(null);
    const result = await savePackages(data);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onNext();
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary">
        Packages
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Bundle lodging, meals, and guided trips into bookable packages.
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
                Package {index + 1}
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
                placeholder="e.g. 3-Night All-Inclusive"
                error={errors.packages?.[index]?.name?.message}
                {...register(`packages.${index}.name`)}
              />

              <Textarea
                label="Description"
                placeholder="What's included in this package?"
                error={errors.packages?.[index]?.description?.message}
                {...register(`packages.${index}.description`)}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Base Rate"
                  type="number"
                  min={0}
                  step={1}
                  placeholder="0"
                  error={errors.packages?.[index]?.base_rate?.message}
                  {...register(`packages.${index}.base_rate`)}
                />
                <Input
                  label="Nights"
                  type="number"
                  min={1}
                  error={errors.packages?.[index]?.nights?.message}
                  {...register(`packages.${index}.nights`)}
                />
              </div>

              <div>
                <label className="small-caps mb-2 block text-sm font-medium text-text-secondary">
                  Includes
                </label>
                <div className="flex gap-6">
                  <Checkbox
                    label="Rooms"
                    {...register(`packages.${index}.includes_rooms`)}
                  />
                  <Checkbox
                    label="Meals"
                    {...register(`packages.${index}.includes_meals`)}
                  />
                  <Checkbox
                    label="Guides"
                    {...register(`packages.${index}.includes_guides`)}
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}

        <button
          type="button"
          onClick={() =>
            append({
              name: "",
              description: "",
              includes_rooms: true,
              includes_meals: true,
              includes_guides: true,
              base_rate: 0,
              nights: 3,
            })
          }
          className="flex w-full items-center justify-center gap-2 rounded-[2px] border border-dashed border-river-rock/30 py-3 text-sm text-river-rock transition-colors hover:border-aged-gold hover:text-aged-gold"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          <span className="small-caps tracking-wider">Add Package</span>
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
