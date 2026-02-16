"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { AlertBanner } from "@/components/ui/alert-banner";
import { saveDayOfWeekRates } from "@/lib/actions/pricing";
import type { DayOfWeekRate } from "@/types/database";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const APPLIES_TO_OPTIONS = [
  { value: "room", label: "Room" },
  { value: "package", label: "Package" },
  { value: "trip", label: "Trip" },
];

interface DowRatesFormProps {
  initialRates: DayOfWeekRate[];
  onSaved: (updated: DayOfWeekRate[]) => void;
}

export function DowRatesForm({ initialRates, onSaved }: DowRatesFormProps) {
  const [appliesTo, setAppliesTo] = useState<"room" | "package" | "trip">(
    "room",
  );
  const [multipliers, setMultipliers] = useState<number[]>(() => {
    const vals = [1, 1, 1, 1, 1, 1, 1];
    for (const r of initialRates) {
      if (r.applies_to === "room") {
        vals[r.day_of_week] = r.multiplier;
      }
    }
    return vals;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleAppliesToChange(target: string) {
    const t = target as "room" | "package" | "trip";
    setAppliesTo(t);
    const vals = [1, 1, 1, 1, 1, 1, 1];
    for (const r of initialRates) {
      if (r.applies_to === t) {
        vals[r.day_of_week] = r.multiplier;
      }
    }
    setMultipliers(vals);
    setSuccess(false);
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSuccess(false);

    const result = await saveDayOfWeekRates({
      rates: multipliers.map((m, i) => ({
        day_of_week: i,
        multiplier: m,
      })),
      applies_to: appliesTo,
    });

    setSaving(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    // Update parent with new rates (merge with existing for other applies_to)
    const updated = initialRates.filter((r) => r.applies_to !== appliesTo);
    for (let i = 0; i < 7; i++) {
      updated.push({
        id: "",
        lodge_id: "",
        day_of_week: i,
        multiplier: multipliers[i],
        applies_to: appliesTo,
      });
    }
    onSaved(updated);
    setSuccess(true);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Day-of-Week Multipliers</CardTitle>
          <div className="w-36">
            <Select
              options={APPLIES_TO_OPTIONS}
              value={appliesTo}
              onChange={(e) => handleAppliesToChange(e.target.value)}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <AlertBanner
            variant="danger"
            onDismiss={() => setError(null)}
            className="mb-4"
          >
            {error}
          </AlertBanner>
        )}
        {success && (
          <AlertBanner
            variant="success"
            onDismiss={() => setSuccess(false)}
            className="mb-4"
          >
            Day-of-week rates saved.
          </AlertBanner>
        )}

        <div className="space-y-2">
          {DAY_NAMES.map((name, i) => (
            <div
              key={i}
              className="flex items-center gap-4 rounded-[2px] border border-river-rock/10 px-4 py-2"
            >
              <span className="w-28 text-sm font-medium text-text-primary">
                {name}
              </span>
              <input
                type="number"
                step={0.01}
                min={0.01}
                max={9.99}
                value={multipliers[i]}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 1;
                  setMultipliers((prev) => {
                    const next = [...prev];
                    next[i] = val;
                    return next;
                  });
                  setSuccess(false);
                }}
                className="w-24 rounded-[2px] border border-river-rock/20 bg-parchment px-3 py-1.5 font-mono-upstream text-sm text-text-primary focus:border-aged-gold focus:outline-none"
              />
              <span className="text-xs text-text-secondary">
                {multipliers[i] === 1
                  ? "base rate"
                  : multipliers[i] > 1
                    ? `+${Math.round((multipliers[i] - 1) * 100)}%`
                    : `-${Math.round((1 - multipliers[i]) * 100)}%`}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-end">
          <Button onClick={handleSave} loading={saving}>
            Save Day-of-Week Rates
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
