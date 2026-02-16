"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface KitchenDateNavProps {
  date: string; // ISO date string e.g. "2026-02-15"
  isToday: boolean;
}

function formatDisplayDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export function KitchenDateNav({ date, isToday }: KitchenDateNavProps) {
  const router = useRouter();

  function navigate(newDate: string) {
    router.push(`/kitchen?date=${newDate}`);
  }

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        onClick={() => navigate(shiftDate(date, -1))}
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
      </Button>

      <span className="min-w-[240px] text-center font-display text-lg font-semibold text-text-primary">
        {formatDisplayDate(date)}
      </span>

      <Button
        variant="outline"
        size="sm"
        onClick={() => navigate(shiftDate(date, 1))}
      >
        <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
      </Button>

      {!isToday && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/kitchen")}
        >
          Today
        </Button>
      )}
    </div>
  );
}
