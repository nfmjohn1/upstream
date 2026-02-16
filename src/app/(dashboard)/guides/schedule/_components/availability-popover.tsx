"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { Modal } from "@/components/ui/modal";
import { setGuideAvailability } from "@/lib/actions/guides";
import type { GuideAvailabilityStatus } from "@/types/database";

const STATUSES: {
  value: GuideAvailabilityStatus;
  label: string;
  bg: string;
}[] = [
  { value: "available", label: "Available", bg: "bg-success/20" },
  { value: "off", label: "Day Off", bg: "bg-river-rock/20" },
  { value: "vacation", label: "Vacation", bg: "bg-info/20" },
  { value: "sick", label: "Sick", bg: "bg-danger/20" },
];

interface AvailabilityPopoverProps {
  open: boolean;
  onClose: () => void;
  guideId: string;
  date: string;
  currentStatus: GuideAvailabilityStatus;
}

export function AvailabilityPopover({
  open,
  onClose,
  guideId,
  date,
  currentStatus,
}: AvailabilityPopoverProps) {
  const router = useRouter();
  const [updating, setUpdating] = useState(false);

  async function handleSelect(status: GuideAvailabilityStatus) {
    if (status === currentStatus) {
      onClose();
      return;
    }

    setUpdating(true);
    await setGuideAvailability({
      guide_id: guideId,
      date,
      status,
    });
    setUpdating(false);
    onClose();
    router.refresh();
  }

  const formattedDate = date
    ? new Date(date + "T12:00:00").toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <Modal open={open} onClose={onClose} title="Set Availability" size="sm">
      <p className="mb-3 text-sm text-text-secondary">{formattedDate}</p>
      <div className="space-y-1">
        {STATUSES.map((s) => (
          <button
            key={s.value}
            type="button"
            disabled={updating}
            onClick={() => handleSelect(s.value)}
            className={cn(
              "flex w-full items-center gap-3 rounded-[2px] px-3 py-2 text-left text-sm transition-colors hover:bg-river-rock/10",
              s.value === currentStatus &&
                "bg-river-rock/10 font-medium",
            )}
          >
            <span className={cn("h-3 w-3 rounded-[1px]", s.bg)} />
            <span className="text-text-primary">{s.label}</span>
            {s.value === currentStatus && (
              <span className="ml-auto text-xs text-aged-gold">Current</span>
            )}
          </button>
        ))}
      </div>
    </Modal>
  );
}
