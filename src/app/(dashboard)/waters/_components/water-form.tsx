"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Modal } from "@/components/ui/modal";
import { waterSchema, type WaterInput } from "@/lib/validations/waters";
import { createWater, updateWater } from "@/lib/actions/waters";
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

interface WaterFormProps {
  open: boolean;
  onClose: () => void;
  water?: Water;
}

export function WaterForm({ open, onClose, water }: WaterFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const isEditing = !!water;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm<WaterInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(waterSchema) as any,
    defaultValues: water
      ? {
          name: water.name,
          max_anglers: water.max_anglers,
          max_boats: water.max_boats,
          description: water.description || "",
          species: water.species,
        }
      : {
          name: "",
          max_anglers: 10,
          max_boats: 5,
          description: "",
          species: [],
        },
  });

  const species = watch("species") || [];

  function addSpecies(s: string) {
    if (!species.includes(s)) {
      setValue("species", [...species, s]);
    }
  }

  function removeSpecies(s: string) {
    setValue(
      "species",
      species.filter((x) => x !== s),
    );
  }

  async function onSubmit(data: WaterInput) {
    setError(null);
    const result = isEditing
      ? await updateWater(water.id, data)
      : await createWater(data);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    reset();
    onClose();
    router.refresh();
  }

  function handleClose() {
    setError(null);
    reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEditing ? "Edit Water" : "Add Water"}
      size="lg"
    >
      {error && (
        <AlertBanner variant="danger" className="mb-4">
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Name"
          placeholder="e.g. Upper Madison River"
          error={errors.name?.message}
          {...register("name")}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Max Anglers / Day"
            type="number"
            min={1}
            error={errors.max_anglers?.message}
            {...register("max_anglers")}
          />
          <Input
            label="Max Boats / Day"
            type="number"
            min={0}
            error={errors.max_boats?.message}
            {...register("max_boats")}
          />
        </div>

        <Textarea
          label="Description"
          placeholder="Optional notes about this water..."
          error={errors.description?.message}
          {...register("description")}
        />

        {/* Species Tag Picker */}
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
                    onClick={() => removeSpecies(s)}
                    className="hover:text-danger"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            {SPECIES_SUGGESTIONS.filter((s) => !species.includes(s)).map(
              (s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addSpecies(s)}
                  className="small-caps rounded-[2px] border border-river-rock/20 px-2 py-0.5 text-xs tracking-wider text-river-rock transition-colors hover:border-aged-gold hover:text-aged-gold"
                >
                  + {s}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Add Water"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
