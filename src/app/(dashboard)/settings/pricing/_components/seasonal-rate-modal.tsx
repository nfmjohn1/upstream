"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  seasonalRateSchema,
  type SeasonalRateInput,
} from "@/lib/validations/pricing";
import {
  createSeasonalRate,
  updateSeasonalRate,
} from "@/lib/actions/pricing";
import type { SeasonalRate } from "@/types/database";

const APPLIES_TO_OPTIONS = [
  { value: "room", label: "Room" },
  { value: "package", label: "Package" },
  { value: "trip", label: "Trip" },
];

interface SeasonalRateModalProps {
  open: boolean;
  season: SeasonalRate | null;
  onClose: () => void;
  onSaved: (saved: SeasonalRate) => void;
}

export function SeasonalRateModal({
  open,
  season,
  onClose,
  onSaved,
}: SeasonalRateModalProps) {
  const [error, setError] = useState<string | null>(null);
  const isEditing = !!season;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<SeasonalRateInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(seasonalRateSchema) as any,
    defaultValues: season
      ? {
          name: season.name,
          start_date: season.start_date,
          end_date: season.end_date,
          multiplier: season.multiplier,
          applies_to: season.applies_to,
        }
      : {
          name: "",
          start_date: "",
          end_date: "",
          multiplier: 1,
          applies_to: "room",
        },
  });

  // Reset form when season changes
  if (open && season) {
    // handled by defaultValues + key on Modal
  }

  async function onSubmit(data: SeasonalRateInput) {
    setError(null);

    if (isEditing) {
      const result = await updateSeasonalRate(season.id, data);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      onSaved({
        ...season,
        name: data.name,
        start_date: data.start_date,
        end_date: data.end_date,
        multiplier: Number(data.multiplier),
        applies_to: data.applies_to as SeasonalRate["applies_to"],
      });
    } else {
      const result = await createSeasonalRate(data);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      onSaved({
        id: result.id!,
        lodge_id: "",
        name: data.name,
        start_date: data.start_date,
        end_date: data.end_date,
        multiplier: Number(data.multiplier),
        applies_to: data.applies_to as SeasonalRate["applies_to"],
        created_at: new Date().toISOString(),
      });
      reset();
    }
  }

  return (
    <Modal
      key={season?.id ?? "new"}
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Seasonal Rate" : "Add Seasonal Rate"}
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && (
          <p className="text-sm text-danger">{error}</p>
        )}

        <Input
          label="Name"
          placeholder="e.g. Peak Summer"
          error={errors.name?.message}
          {...register("name")}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            error={errors.start_date?.message}
            {...register("start_date")}
          />
          <Input
            label="End Date"
            type="date"
            error={errors.end_date?.message}
            {...register("end_date")}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Multiplier"
            type="number"
            step={0.01}
            min={0.01}
            max={9.99}
            placeholder="1.25"
            error={errors.multiplier?.message}
            {...register("multiplier")}
          />
          <Select
            label="Applies To"
            options={APPLIES_TO_OPTIONS}
            error={errors.applies_to?.message}
            {...register("applies_to")}
          />
        </div>

        <p className="text-xs text-text-secondary">
          A multiplier of 1.25 means a 25% increase. Below 1.00 is a discount
          (e.g. 0.80 = 20% off).
        </p>

        <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Create Season"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
