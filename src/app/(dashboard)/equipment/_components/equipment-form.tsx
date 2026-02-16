"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Modal } from "@/components/ui/modal";
import {
  equipmentSchema,
  type EquipmentInput,
} from "@/lib/validations/equipment";
import { createEquipment, updateEquipment } from "@/lib/actions/equipment";
import type { Equipment } from "@/types/database";

const TYPE_OPTIONS = [
  { value: "boat", label: "Boat" },
  { value: "rod", label: "Rod" },
  { value: "waders", label: "Waders" },
  { value: "reel", label: "Reel" },
  { value: "other", label: "Other" },
];

const STATUS_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "in_use", label: "In Use" },
  { value: "maintenance", label: "Maintenance" },
];

interface EquipmentFormProps {
  open: boolean;
  onClose: () => void;
  equipment?: Equipment;
}

export function EquipmentForm({ open, onClose, equipment }: EquipmentFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const isEditing = !!equipment;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<EquipmentInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(equipmentSchema) as any,
    defaultValues: equipment
      ? {
          name: equipment.name,
          type: equipment.type,
          max_per_day: equipment.max_per_day,
          status: equipment.status,
        }
      : {
          name: "",
          type: "boat",
          max_per_day: 1,
          status: "available",
        },
  });

  async function onSubmit(data: EquipmentInput) {
    setError(null);
    const result = isEditing
      ? await updateEquipment(equipment.id, data)
      : await createEquipment(data);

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
      title={isEditing ? "Edit Equipment" : "Add Equipment"}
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
          placeholder="e.g. Drift Boat #1"
          error={errors.name?.message}
          {...register("name")}
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Type"
            options={TYPE_OPTIONS}
            error={errors.type?.message}
            {...register("type")}
          />
          <Input
            label="Max Per Day"
            type="number"
            min={1}
            error={errors.max_per_day?.message}
            {...register("max_per_day")}
          />
        </div>

        {isEditing && (
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            error={errors.status?.message}
            {...register("status")}
          />
        )}

        <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Add Equipment"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
