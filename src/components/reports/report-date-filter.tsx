"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";
import { getDefaultDateRange, formatDateRange } from "@/lib/utils/format";

interface ReportDateFilterProps {
  startDate: string;
  endDate: string;
  basePath: string;
}

const PRESETS = [
  { label: "This Month", period: "month" as const },
  { label: "This Season", period: "season" as const },
  { label: "This Year", period: "year" as const },
];

export function ReportDateFilter({
  startDate,
  endDate,
  basePath,
}: ReportDateFilterProps) {
  const router = useRouter();
  const [start, setStart] = useState(startDate);
  const [end, setEnd] = useState(endDate);

  function applyRange() {
    if (start && end) {
      router.push(`${basePath}?start=${start}&end=${end}`);
    }
  }

  function applyPreset(period: "month" | "season" | "year") {
    const range = getDefaultDateRange(period);
    router.push(`${basePath}?start=${range.start}&end=${range.end}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Calendar className="h-4 w-4 text-river-rock" strokeWidth={1.5} />
      <p className="text-sm text-text-secondary">
        {formatDateRange(startDate, endDate)}
      </p>

      <div className="flex items-center gap-2">
        <Input
          type="date"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="w-36 text-xs"
        />
        <span className="text-xs text-text-secondary">to</span>
        <Input
          type="date"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          className="w-36 text-xs"
        />
        <Button variant="outline" size="sm" onClick={applyRange}>
          Apply
        </Button>
      </div>

      <div className="flex gap-1">
        {PRESETS.map((p) => (
          <button
            key={p.period}
            onClick={() => applyPreset(p.period)}
            className={cn(
              "small-caps rounded-[2px] px-2.5 py-1 text-[10px] font-medium transition-colors",
              "border border-river-rock/20 text-text-secondary hover:border-aged-gold hover:text-aged-gold",
            )}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
