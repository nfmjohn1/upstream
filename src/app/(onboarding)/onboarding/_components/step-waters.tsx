"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertBanner } from "@/components/ui/alert-banner";
import { saveWaters } from "@/lib/actions/onboarding";
import { watersStepSchema, type WatersStepInput } from "@/lib/validations/onboarding";
import type { Water } from "@/types/database";

const SPECIES_SUGGESTIONS = [
  "Rainbow Trout",
  "Brown Trout",
  "Cutthroat Trout",
  "Brook Trout",
  "Bull Trout",
  "Steelhead",
  "Salmon",
  "Largemouth Bass",
  "Smallmouth Bass",
  "Northern Pike",
];

interface StepWatersProps {
  lodgeId: string;
  initialWaters: Water[];
  onNext: () => void;
}

export function StepWaters({ initialWaters, onNext }: StepWatersProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<WatersStepInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(watersStepSchema) as any,
    defaultValues: {
      waters:
        initialWaters.length > 0
          ? initialWaters.map((w) => ({
              name: w.name,
              max_anglers: w.max_anglers,
              max_boats: w.max_boats,
              description: w.description || "",
              species: w.species,
            }))
          : [
              {
                name: "",
                max_anglers: 10,
                max_boats: 5,
                description: "",
                species: [],
              },
            ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "waters",
  });

  async function onSubmit(data: WatersStepInput) {
    setError(null);
    const result = await saveWaters(data);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onNext();
  }

  function addSpecies(index: number, species: string) {
    const current = watch(`waters.${index}.species`) || [];
    if (!current.includes(species)) {
      setValue(`waters.${index}.species`, [...current, species]);
    }
  }

  function removeSpecies(index: number, species: string) {
    const current = watch(`waters.${index}.species`) || [];
    setValue(
      `waters.${index}.species`,
      current.filter((s) => s !== species),
    );
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary">
        Waters &amp; Destinations
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Add the rivers, lakes, and streams your lodge fishes.
      </p>

      {error && (
        <AlertBanner variant="danger" className="mt-4">
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
        {fields.map((field, index) => {
          const species = watch(`waters.${index}.species`) || [];
          return (
            <Card key={field.id} padding="md">
              <div className="mb-4 flex items-center justify-between">
                <span className="small-caps text-xs tracking-wider text-text-secondary">
                  Water {index + 1}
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
                  placeholder="e.g. Madison River — Upper Stretch"
                  error={errors.waters?.[index]?.name?.message}
                  {...register(`waters.${index}.name`)}
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Max Anglers / Day"
                    type="number"
                    min={1}
                    error={errors.waters?.[index]?.max_anglers?.message}
                    {...register(`waters.${index}.max_anglers`)}
                  />
                  <Input
                    label="Max Boats / Day"
                    type="number"
                    min={0}
                    error={errors.waters?.[index]?.max_boats?.message}
                    {...register(`waters.${index}.max_boats`)}
                  />
                </div>

                <Textarea
                  label="Description"
                  placeholder="Description of this water..."
                  error={errors.waters?.[index]?.description?.message}
                  {...register(`waters.${index}.description`)}
                />

                {/* Species */}
                <div>
                  <label className="small-caps mb-2 block text-sm font-medium text-text-secondary">
                    Species
                  </label>

                  {species.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {species.map((s) => (
                        <span
                          key={s}
                          className="small-caps inline-flex items-center gap-1 rounded-[2px] border border-aged-gold/30 bg-aged-gold/10 px-2 py-0.5 text-xs tracking-wider text-aged-gold"
                        >
                          {s}
                          <button
                            type="button"
                            onClick={() => removeSpecies(index, s)}
                            className="hover:text-danger"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {SPECIES_SUGGESTIONS.filter(
                      (s) => !species.includes(s),
                    ).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => addSpecies(index, s)}
                        className="small-caps rounded-[2px] border border-river-rock/20 px-2 py-0.5 text-xs tracking-wider text-river-rock transition-colors hover:border-aged-gold hover:text-aged-gold"
                      >
                        + {s}
                      </button>
                    ))}
                  </div>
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
              max_anglers: 10,
              max_boats: 5,
              description: "",
              species: [],
            })
          }
          className="flex w-full items-center justify-center gap-2 rounded-[2px] border border-dashed border-river-rock/30 py-3 text-sm text-river-rock transition-colors hover:border-aged-gold hover:text-aged-gold"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          <span className="small-caps tracking-wider">Add Water</span>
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
