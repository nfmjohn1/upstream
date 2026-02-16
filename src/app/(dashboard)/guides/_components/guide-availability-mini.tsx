"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { setGuideAvailability } from "@/lib/actions/guides";
import type { GuideAvailability, GuideAvailabilityStatus } from "@/types/database";

const STATUS_COLORS: Record<
  GuideAvailabilityStatus,
  { bg: string; label: string }
> = {
  available: { bg: "bg-success/20", label: "Available" },
  off: { bg: "bg-river-rock/20", label: "Day Off" },
  vacation: { bg: "bg-info/20", label: "Vacation" },
  sick: { bg: "bg-danger/20", label: "Sick" },
};

const STATUS_CYCLE: GuideAvailabilityStatus[] = [
  "available",
  "off",
  "vacation",
  "sick",
];

interface GuideAvailabilityMiniProps {
  guideId: string;
  availability: GuideAvailability[];
}

export function GuideAvailabilityMini({
  guideId,
  availability,
}: GuideAvailabilityMiniProps) {
  const router = useRouter();
  const [updating, setUpdating] = useState<string | null>(null);

  // Build a map of date -> status
  const availMap = new Map<string, GuideAvailabilityStatus>();
  for (const a of availability) {
    availMap.set(a.date, a.status);
  }

  // Generate 30 days starting today
  const today = new Date();
  const days: { date: string; dayNum: number; isToday: boolean }[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    days.push({
      date: dateStr,
      dayNum: d.getDate(),
      isToday: i === 0,
    });
  }

  async function handleClick(date: string) {
    const currentStatus = availMap.get(date) ?? "available";
    const currentIdx = STATUS_CYCLE.indexOf(currentStatus);
    const nextStatus = STATUS_CYCLE[(currentIdx + 1) % STATUS_CYCLE.length];

    setUpdating(date);
    await setGuideAvailability({
      guide_id: guideId,
      date,
      status: nextStatus,
    });
    setUpdating(null);
    router.refresh();
  }

  return (
    <div>
      {/* Legend */}
      <div className="mb-3 flex flex-wrap gap-3">
        {STATUS_CYCLE.map((status) => (
          <div key={status} className="flex items-center gap-1.5">
            <div
              className={cn("h-3 w-3 rounded-[1px]", STATUS_COLORS[status].bg)}
            />
            <span className="text-[10px] text-text-secondary">
              {STATUS_COLORS[status].label}
            </span>
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const status = availMap.get(day.date) ?? "available";
          const colors = STATUS_COLORS[status];
          const isUpdating = updating === day.date;

          return (
            <button
              key={day.date}
              onClick={() => handleClick(day.date)}
              disabled={isUpdating}
              title={`${day.date}: ${colors.label}`}
              className={cn(
                "flex h-8 w-full items-center justify-center rounded-[2px] text-xs transition-all",
                colors.bg,
                day.isToday && "ring-1 ring-aged-gold",
                isUpdating && "animate-pulse opacity-50",
                "hover:ring-1 hover:ring-aged-gold/50",
              )}
            >
              <span
                className={cn(
                  "font-mono-upstream",
                  day.isToday
                    ? "font-semibold text-aged-gold"
                    : "text-text-secondary",
                )}
              >
                {day.dayNum}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-[10px] text-text-secondary">
        Click a day to cycle through statuses
      </p>
    </div>
  );
}
