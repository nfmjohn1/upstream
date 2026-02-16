"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Modal } from "@/components/ui/modal";
import {
  guideFormSchema,
  type GuideFormInput,
} from "@/lib/validations/guides";
import { createGuide, updateGuide } from "@/lib/actions/guides";
import type { Guide } from "@/types/database";

const PAY_TYPES = [
  { value: "", label: "Not set" },
  { value: "flat", label: "Flat rate per day" },
  { value: "percentage", label: "Percentage of booking" },
];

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
  "Spring Creeks",
  "Backcountry",
  "Beginners",
  "Trophy Trout",
  "Cutthroat",
  "Sight Fishing",
];

interface GuideFormProps {
  open: boolean;
  onClose: () => void;
  guide?: Guide;
}

export function GuideForm({ open, onClose, guide }: GuideFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const isEditing = !!guide;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm<GuideFormInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(guideFormSchema) as any,
    defaultValues: guide
      ? {
          name: guide.name,
          bio: guide.bio || "",
          photo_url: guide.photo_url,
          specialties: guide.specialties,
          pay_rate: guide.pay_rate,
          pay_type: guide.pay_type,
          active: guide.active,
        }
      : {
          name: "",
          bio: "",
          photo_url: null,
          specialties: [],
          pay_rate: null,
          pay_type: null,
          active: true,
        },
  });

  const specialties = watch("specialties") || [];
  const payType = watch("pay_type");

  function toggleSpecialty(spec: string) {
    if (specialties.includes(spec)) {
      setValue(
        "specialties",
        specialties.filter((s) => s !== spec),
      );
    } else {
      setValue("specialties", [...specialties, spec]);
    }
  }

  async function onSubmit(data: GuideFormInput) {
    setError(null);

    // Normalize pay_type
    const submitData = {
      ...data,
      pay_type: data.pay_type || null,
      pay_rate: data.pay_type ? data.pay_rate : null,
    };

    const result = isEditing
      ? await updateGuide(guide.id, submitData)
      : await createGuide(submitData);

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
      title={isEditing ? "Edit Guide" : "Add Guide"}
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
          placeholder="e.g. Jake Morrison"
          error={errors.name?.message}
          {...register("name")}
        />

        <Textarea
          label="Bio"
          placeholder="Background, experience, style..."
          error={errors.bio?.message}
          {...register("bio")}
        />

        {/* Specialties */}
        <div>
          <label className="small-caps mb-2 block text-sm font-medium text-text-secondary">
            Specialties
          </label>
          <div className="flex flex-wrap gap-2">
            {SPECIALTY_SUGGESTIONS.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => toggleSpecialty(spec)}
              >
                <Badge
                  variant={specialties.includes(spec) ? "gold" : "default"}
                >
                  {spec}
                </Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Pay Structure */}
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Pay Type"
            options={PAY_TYPES}
            error={errors.pay_type?.message}
            {...register("pay_type")}
          />
          {payType && (
            <Input
              label={payType === "flat" ? "Daily Rate ($)" : "Percentage (%)"}
              type="number"
              min={0}
              step={payType === "flat" ? 1 : 0.1}
              placeholder={payType === "flat" ? "450" : "15"}
              error={errors.pay_rate?.message}
              {...register("pay_rate")}
            />
          )}
        </div>

        {/* Active Checkbox */}
        {isEditing && (
          <Checkbox
            label="Active"
            checked={watch("active")}
            onChange={(e) =>
              setValue("active", (e.target as HTMLInputElement).checked)
            }
          />
        )}

        <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Add Guide"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
