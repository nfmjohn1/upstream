"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Modal } from "@/components/ui/modal";
import { roomSchema, type RoomInput } from "@/lib/validations/rooms";
import { createRoom, updateRoom } from "@/lib/actions/rooms";
import type { Room } from "@/types/database";

const ROOM_TYPES = [
  { value: "single", label: "Single" },
  { value: "double", label: "Double" },
  { value: "cabin", label: "Cabin" },
  { value: "suite", label: "Suite" },
];

const AMENITY_OPTIONS = [
  "Private Bath",
  "Fireplace",
  "Kitchenette",
  "River View",
  "Hot Tub",
  "WiFi",
  "A/C",
  "Deck/Patio",
];

interface RoomFormProps {
  open: boolean;
  onClose: () => void;
  room?: Room;
}

export function RoomForm({ open, onClose, room }: RoomFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const isEditing = !!room;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm<RoomInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(roomSchema) as any,
    defaultValues: room
      ? {
          name: room.name,
          type: room.type,
          capacity: room.capacity,
          rate: room.rate,
          amenities: room.amenities,
          description: room.description || "",
        }
      : {
          name: "",
          type: "double",
          capacity: 2,
          rate: 0,
          amenities: [],
          description: "",
        },
  });

  const amenities = watch("amenities") || [];

  function toggleAmenity(amenity: string) {
    if (amenities.includes(amenity)) {
      setValue(
        "amenities",
        amenities.filter((a) => a !== amenity),
      );
    } else {
      setValue("amenities", [...amenities, amenity]);
    }
  }

  async function onSubmit(data: RoomInput) {
    setError(null);
    const result = isEditing
      ? await updateRoom(room.id, data)
      : await createRoom(data);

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
      title={isEditing ? "Edit Room" : "Add Room"}
      size="lg"
    >
      {error && (
        <AlertBanner variant="danger" className="mb-4">
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Name"
            placeholder="e.g. The Madison Suite"
            error={errors.name?.message}
            {...register("name")}
          />
          <Select
            label="Type"
            options={ROOM_TYPES}
            error={errors.type?.message}
            {...register("type")}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Capacity"
            type="number"
            min={1}
            max={20}
            error={errors.capacity?.message}
            {...register("capacity")}
          />
          <Input
            label="Nightly Rate"
            type="number"
            min={0}
            step={1}
            placeholder="0"
            error={errors.rate?.message}
            {...register("rate")}
          />
        </div>

        <div>
          <label className="small-caps mb-2 block text-sm font-medium text-text-secondary">
            Amenities
          </label>
          <div className="flex flex-wrap gap-3">
            {AMENITY_OPTIONS.map((amenity) => (
              <Checkbox
                key={amenity}
                label={amenity}
                checked={amenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
              />
            ))}
          </div>
        </div>

        <Textarea
          label="Description"
          placeholder="Optional notes about this room..."
          error={errors.description?.message}
          {...register("description")}
        />

        <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Add Room"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
