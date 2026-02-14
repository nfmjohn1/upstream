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
import { Checkbox } from "@/components/ui/checkbox";
import { AlertBanner } from "@/components/ui/alert-banner";
import { saveRooms } from "@/lib/actions/onboarding";
import { roomsStepSchema, type RoomsStepInput } from "@/lib/validations/onboarding";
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

interface StepRoomsProps {
  lodgeId: string;
  initialRooms: Room[];
  onNext: () => void;
}

export function StepRooms({ initialRooms, onNext }: StepRoomsProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<RoomsStepInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(roomsStepSchema) as any,
    defaultValues: {
      rooms:
        initialRooms.length > 0
          ? initialRooms.map((r) => ({
              name: r.name,
              type: r.type,
              capacity: r.capacity,
              rate: r.rate,
              amenities: r.amenities,
              description: r.description || "",
            }))
          : [
              {
                name: "",
                type: "double" as const,
                capacity: 2,
                rate: 0,
                amenities: [],
                description: "",
              },
            ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "rooms",
  });

  async function onSubmit(data: RoomsStepInput) {
    setError(null);
    const result = await saveRooms(data);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onNext();
  }

  function toggleAmenity(index: number, amenity: string) {
    const current = watch(`rooms.${index}.amenities`) || [];
    if (current.includes(amenity)) {
      setValue(
        `rooms.${index}.amenities`,
        current.filter((a) => a !== amenity),
      );
    } else {
      setValue(`rooms.${index}.amenities`, [...current, amenity]);
    }
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary">
        Accommodations
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Add your rooms, cabins, and suites. You can always add more later.
      </p>

      {error && (
        <AlertBanner variant="danger" className="mt-4">
          {error}
        </AlertBanner>
      )}

      {errors.rooms?.root?.message && (
        <AlertBanner variant="danger" className="mt-4">
          {errors.rooms.root.message}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
        {fields.map((field, index) => {
          const roomAmenities = watch(`rooms.${index}.amenities`) || [];
          return (
            <Card key={field.id} padding="md">
              <div className="mb-4 flex items-center justify-between">
                <span className="small-caps text-xs tracking-wider text-text-secondary">
                  Room {index + 1}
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
                    placeholder="e.g. The Madison Suite"
                    error={errors.rooms?.[index]?.name?.message}
                    {...register(`rooms.${index}.name`)}
                  />
                  <Select
                    label="Type"
                    options={ROOM_TYPES}
                    error={errors.rooms?.[index]?.type?.message}
                    {...register(`rooms.${index}.type`)}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <Input
                    label="Capacity"
                    type="number"
                    min={1}
                    max={20}
                    error={errors.rooms?.[index]?.capacity?.message}
                    {...register(`rooms.${index}.capacity`)}
                  />
                  <Input
                    label="Nightly Rate"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="0"
                    error={errors.rooms?.[index]?.rate?.message}
                    {...register(`rooms.${index}.rate`)}
                  />
                  <div /> {/* Spacer */}
                </div>

                <div>
                  <label className="small-caps mb-2 block text-sm font-medium text-text-secondary">
                    Amenities
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {AMENITY_OPTIONS.map((amenity) => (
                      <Checkbox
                        key={amenity}
                        id={`room-${index}-${amenity.toLowerCase().replace(/\s+/g, "-")}`}
                        label={amenity}
                        checked={roomAmenities.includes(amenity)}
                        onChange={() => toggleAmenity(index, amenity)}
                      />
                    ))}
                  </div>
                </div>

                <Textarea
                  label="Description"
                  placeholder="Optional notes about this room..."
                  error={errors.rooms?.[index]?.description?.message}
                  {...register(`rooms.${index}.description`)}
                />
              </div>
            </Card>
          );
        })}

        <button
          type="button"
          onClick={() =>
            append({
              name: "",
              type: "double",
              capacity: 2,
              rate: 0,
              amenities: [],
              description: "",
            })
          }
          className="flex w-full items-center justify-center gap-2 rounded-[2px] border border-dashed border-river-rock/30 py-3 text-sm text-river-rock transition-colors hover:border-aged-gold hover:text-aged-gold"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          <span className="small-caps tracking-wider">Add Room</span>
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
