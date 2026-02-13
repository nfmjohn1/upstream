"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { updateLodgeDetails } from "@/lib/actions/onboarding";
import {
  lodgeDetailsSchema,
  type LodgeDetailsInput,
} from "@/lib/validations/onboarding";
import type { Lodge } from "@/types/database";

interface StepLodgeProps {
  lodge: Lodge;
  onNext: () => void;
}

export function StepLodge({ lodge, onNext }: StepLodgeProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LodgeDetailsInput>({
    resolver: zodResolver(lodgeDetailsSchema),
    defaultValues: {
      location: lodge.location || "",
      description: lodge.description || "",
      phone: lodge.phone || "",
      email: lodge.email || "",
      website: lodge.website || "",
    },
  });

  async function onSubmit(data: LodgeDetailsInput) {
    setError(null);
    const result = await updateLodgeDetails(data);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onNext();
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary">
        Lodge Details
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Tell us about your lodge. You can always update these later.
      </p>

      {error && (
        <AlertBanner variant="danger" className="mt-4">
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        {/* Lodge name — read only */}
        <div>
          <label className="small-caps mb-1.5 block text-xs tracking-wider text-text-secondary">
            Lodge Name
          </label>
          <p className="font-display text-lg text-text-primary">{lodge.name}</p>
        </div>

        <Input
          label="Location"
          placeholder="West Yellowstone, Montana"
          error={errors.location?.message}
          {...register("location")}
        />

        <Textarea
          label="Description"
          placeholder="A brief description of your lodge and what makes it special..."
          error={errors.description?.message}
          {...register("description")}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Phone"
            type="tel"
            placeholder="(406) 555-0123"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <Input
            label="Email"
            type="email"
            placeholder="info@yourlodge.com"
            error={errors.email?.message}
            {...register("email")}
          />
        </div>

        <Input
          label="Website"
          type="url"
          placeholder="https://yourlodge.com"
          error={errors.website?.message}
          {...register("website")}
        />

        <div className="flex justify-end pt-4">
          <Button type="submit" loading={isSubmitting}>
            Save &amp; Continue
          </Button>
        </div>
      </form>
    </div>
  );
}
