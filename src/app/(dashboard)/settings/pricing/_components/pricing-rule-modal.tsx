"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  pricingRuleSchema,
  type PricingRuleInput,
} from "@/lib/validations/pricing";
import {
  createPricingRule,
  updatePricingRule,
} from "@/lib/actions/pricing";
import type { PricingRule } from "@/types/database";

const TYPE_OPTIONS = [
  { value: "early_bird", label: "Early Bird" },
  { value: "returning_guest", label: "Returning Guest" },
];

interface PricingRuleModalProps {
  open: boolean;
  rule: PricingRule | null;
  onClose: () => void;
  onSaved: (saved: PricingRule) => void;
}

export function PricingRuleModal({
  open,
  rule,
  onClose,
  onSaved,
}: PricingRuleModalProps) {
  const [error, setError] = useState<string | null>(null);
  const isEditing = !!rule;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    reset,
  } = useForm<PricingRuleInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(pricingRuleSchema) as any,
    defaultValues: rule
      ? {
          name: rule.name,
          type: rule.type,
          discount_percent: rule.discount_percent,
          min_days_advance: rule.min_days_advance,
          min_past_trips: rule.min_past_trips,
          active: rule.active,
        }
      : {
          name: "",
          type: "early_bird",
          discount_percent: 10,
          min_days_advance: 30,
          min_past_trips: 1,
          active: true,
        },
  });

  const ruleType = watch("type");

  async function onSubmit(data: PricingRuleInput) {
    setError(null);

    // Normalize fields based on type
    const payload: PricingRuleInput = {
      ...data,
      min_days_advance:
        data.type === "early_bird" ? data.min_days_advance : null,
      min_past_trips:
        data.type === "returning_guest" ? data.min_past_trips : null,
    };

    if (isEditing) {
      const result = await updatePricingRule(rule.id, payload);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      onSaved({
        ...rule,
        name: payload.name,
        type: payload.type as PricingRule["type"],
        discount_percent: Number(payload.discount_percent),
        min_days_advance: payload.min_days_advance
          ? Number(payload.min_days_advance)
          : null,
        min_past_trips: payload.min_past_trips
          ? Number(payload.min_past_trips)
          : null,
        active: payload.active,
      });
    } else {
      const result = await createPricingRule(payload);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      onSaved({
        id: result.id!,
        lodge_id: "",
        name: payload.name,
        type: payload.type as PricingRule["type"],
        discount_percent: Number(payload.discount_percent),
        min_days_advance: payload.min_days_advance
          ? Number(payload.min_days_advance)
          : null,
        min_past_trips: payload.min_past_trips
          ? Number(payload.min_past_trips)
          : null,
        active: payload.active,
        created_at: new Date().toISOString(),
      });
      reset();
    }
  }

  return (
    <Modal
      key={rule?.id ?? "new"}
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Discount Rule" : "Add Discount Rule"}
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <p className="text-sm text-danger">{error}</p>}

        <Input
          label="Name"
          placeholder="e.g. Early Bird Special"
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
            label="Discount %"
            type="number"
            step={0.01}
            min={0.01}
            max={100}
            placeholder="10"
            error={errors.discount_percent?.message}
            {...register("discount_percent")}
          />
        </div>

        {ruleType === "early_bird" && (
          <Input
            label="Minimum Days in Advance"
            type="number"
            min={1}
            placeholder="30"
            error={errors.min_days_advance?.message}
            {...register("min_days_advance")}
          />
        )}

        {ruleType === "returning_guest" && (
          <Input
            label="Minimum Past Trips"
            type="number"
            min={1}
            placeholder="1"
            error={errors.min_past_trips?.message}
            {...register("min_past_trips")}
          />
        )}

        <p className="text-xs text-text-secondary">
          {ruleType === "early_bird"
            ? "Discount applies when the booking is created at least this many days before check-in."
            : "Discount applies when the guest has completed at least this many previous stays."}
        </p>

        {/* Hidden active field — always true for new, preserved for edits */}
        <input type="hidden" {...register("active")} />

        <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Create Rule"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
