"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Modal } from "@/components/ui/modal";
import { Checkbox } from "@/components/ui/checkbox";
import { setBulkAvailability } from "@/lib/actions/guides";
import type { GuideGridRow } from "@/lib/queries/guides";

const STATUS_OPTIONS = [
  { value: "off", label: "Day Off" },
  { value: "vacation", label: "Vacation" },
  { value: "sick", label: "Sick" },
  { value: "available", label: "Available (clear)" },
];

interface BulkAvailabilityModalProps {
  open: boolean;
  onClose: () => void;
  guides: GuideGridRow[];
}

export function BulkAvailabilityModal({
  open,
  onClose,
  guides,
}: BulkAvailabilityModalProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [selectedGuides, setSelectedGuides] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("off");

  function toggleGuide(guideId: string) {
    setSelectedGuides((prev) =>
      prev.includes(guideId)
        ? prev.filter((id) => id !== guideId)
        : [...prev, guideId],
    );
  }

  function handleClose() {
    setError(null);
    setSelectedGuides([]);
    setStartDate("");
    setEndDate("");
    setStatus("off");
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (selectedGuides.length === 0) {
      setError("Select at least one guide");
      return;
    }
    if (!startDate || !endDate) {
      setError("Select a date range");
      return;
    }
    if (endDate < startDate) {
      setError("End date must be on or after start date");
      return;
    }

    setSubmitting(true);
    setError(null);

    // Process each guide sequentially
    for (const guideId of selectedGuides) {
      const result = await setBulkAvailability({
        guide_id: guideId,
        start_date: startDate,
        end_date: endDate,
        status: status as "available" | "off" | "vacation" | "sick",
      });

      if ("error" in result) {
        setError(result.error);
        setSubmitting(false);
        return;
      }
    }

    setSubmitting(false);
    handleClose();
    router.refresh();
  }

  // Calculate day count
  const dayCount =
    startDate && endDate && endDate >= startDate
      ? Math.floor(
          (new Date(endDate + "T12:00:00").getTime() -
            new Date(startDate + "T12:00:00").getTime()) /
            (1000 * 60 * 60 * 24),
        ) + 1
      : 0;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Set Bulk Availability"
      size="md"
    >
      {error && (
        <AlertBanner variant="danger" className="mb-4">
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Guide Selection */}
        <div>
          <label className="small-caps mb-2 block text-sm font-medium text-text-secondary">
            Guides
          </label>
          <div className="max-h-40 space-y-1 overflow-y-auto rounded-[2px] border border-river-rock/20 p-2">
            {guides.map((guide) => (
              <Checkbox
                key={guide.id}
                label={guide.name}
                checked={selectedGuides.includes(guide.id)}
                onChange={() => toggleGuide(guide.id)}
              />
            ))}
          </div>
          <p className="mt-1 text-xs text-text-secondary">
            {selectedGuides.length} selected
          </p>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        {dayCount > 0 && (
          <p className="text-sm text-text-secondary">
            {dayCount} day{dayCount > 1 ? "s" : ""} for{" "}
            {selectedGuides.length} guide
            {selectedGuides.length > 1 ? "s" : ""}
          </p>
        )}

        {/* Status */}
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus((e.target as HTMLSelectElement).value)}
          options={STATUS_OPTIONS}
        />

        <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Apply
          </Button>
        </div>
      </form>
    </Modal>
  );
}
