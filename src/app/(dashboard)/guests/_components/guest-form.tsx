"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Modal } from "@/components/ui/modal";
import { guestSchema, type GuestInput } from "@/lib/validations/guests";
import { createGuest, updateGuest } from "@/lib/actions/guests";
import type { Guest } from "@/types/database";

const SKILL_LEVELS = [
  { value: "", label: "Not specified" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
];

const TAG_OPTIONS = ["VIP", "Returning", "Referral", "Corporate", "Media"];

interface GuestFormProps {
  open: boolean;
  onClose: () => void;
  guest?: Guest;
}

export function GuestForm({ open, onClose, guest }: GuestFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const isEditing = !!guest;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm<GuestInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(guestSchema) as any,
    defaultValues: guest
      ? {
          name: guest.name,
          email: guest.email || "",
          phone: guest.phone || "",
          address: guest.address || "",
          skill_level: guest.skill_level || null,
          dietary: guest.dietary || "",
          allergies: guest.allergies || "",
          gear_needs: guest.gear_needs || "",
          emergency_contact: guest.emergency_contact || "",
          emergency_phone: guest.emergency_phone || "",
          notes: guest.notes || "",
          tags: guest.tags ?? [],
        }
      : {
          name: "",
          email: "",
          phone: "",
          address: "",
          skill_level: null,
          dietary: "",
          allergies: "",
          gear_needs: "",
          emergency_contact: "",
          emergency_phone: "",
          notes: "",
          tags: [],
        },
  });

  const tags = watch("tags") || [];

  function toggleTag(tag: string) {
    if (tags.includes(tag)) {
      setValue(
        "tags",
        tags.filter((t) => t !== tag),
      );
    } else {
      setValue("tags", [...tags, tag]);
    }
  }

  async function onSubmit(data: GuestInput) {
    setError(null);
    const result = isEditing
      ? await updateGuest(guest.id, data)
      : await createGuest(data);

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
      title={isEditing ? "Edit Guest" : "Add Guest"}
      size="lg"
    >
      {error && (
        <AlertBanner variant="danger" className="mb-4">
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Contact Info */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Full Name"
            placeholder="e.g. John Gierach"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Email"
            type="email"
            placeholder="john@example.com"
            error={errors.email?.message}
            {...register("email")}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Phone"
            placeholder="(555) 123-4567"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <Select
            label="Skill Level"
            options={SKILL_LEVELS}
            error={errors.skill_level?.message}
            {...register("skill_level")}
          />
        </div>

        <Input
          label="Address"
          placeholder="City, State or full address"
          error={errors.address?.message}
          {...register("address")}
        />

        {/* Preferences */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Dietary Restrictions"
            placeholder="e.g. Gluten-free, Vegetarian"
            error={errors.dietary?.message}
            {...register("dietary")}
          />
          <Input
            label="Allergies"
            placeholder="e.g. Shellfish, Tree nuts"
            error={errors.allergies?.message}
            {...register("allergies")}
          />
        </div>

        <Input
          label="Gear Needs"
          placeholder="e.g. Needs waders (size 10), rents rods"
          error={errors.gear_needs?.message}
          {...register("gear_needs")}
        />

        {/* Emergency Contact */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Emergency Contact"
            placeholder="Contact name"
            error={errors.emergency_contact?.message}
            {...register("emergency_contact")}
          />
          <Input
            label="Emergency Phone"
            placeholder="(555) 123-4567"
            error={errors.emergency_phone?.message}
            {...register("emergency_phone")}
          />
        </div>

        {/* Tags */}
        <div>
          <label className="small-caps mb-2 block text-sm font-medium text-text-secondary">
            Tags
          </label>
          <div className="flex flex-wrap gap-3">
            {TAG_OPTIONS.map((tag) => (
              <Checkbox
                key={tag}
                label={tag}
                checked={tags.includes(tag)}
                onChange={() => toggleTag(tag)}
              />
            ))}
          </div>
        </div>

        {/* Notes */}
        <Textarea
          label="Notes"
          placeholder="Any additional notes about this guest..."
          error={errors.notes?.message}
          {...register("notes")}
        />

        <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Add Guest"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
