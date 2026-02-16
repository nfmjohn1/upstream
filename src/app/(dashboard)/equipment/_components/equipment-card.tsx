"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import type { EquipmentWithUsage } from "@/lib/queries/equipment";
import type { EquipmentType, EquipmentStatus } from "@/types/database";

const TYPE_LABELS: Record<EquipmentType, string> = {
  boat: "Boat",
  rod: "Rod",
  waders: "Waders",
  reel: "Reel",
  other: "Other",
};

const TYPE_VARIANTS: Record<EquipmentType, "info" | "success" | "warning" | "gold" | "default"> = {
  boat: "info",
  rod: "success",
  waders: "warning",
  reel: "gold",
  other: "default",
};

const STATUS_LABELS: Record<EquipmentStatus, string> = {
  available: "Available",
  in_use: "In Use",
  maintenance: "Maintenance",
};

const STATUS_VARIANTS: Record<EquipmentStatus, "success" | "warning" | "danger"> = {
  available: "success",
  in_use: "warning",
  maintenance: "danger",
};

function UsageBar({ used, max }: { used: number; max: number }) {
  const pct = max > 0 ? Math.min((used / max) * 100, 100) : 0;
  const atCapacity = used >= max && max > 0;
  const nearCapacity = pct >= 75 && !atCapacity;

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="small-caps text-xs text-text-secondary">
          Today&apos;s Usage
        </span>
        <span className="font-mono-upstream text-xs text-text-secondary">
          {used}/{max}
        </span>
      </div>
      <div className="mt-1 h-1.5 rounded-[1px] bg-river-rock/10">
        <div
          className={cn(
            "h-full rounded-[1px] transition-all",
            atCapacity
              ? "bg-danger"
              : nearCapacity
                ? "bg-aged-gold"
                : "bg-success",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

interface EquipmentCardProps {
  equipment: EquipmentWithUsage;
}

export function EquipmentCard({ equipment }: EquipmentCardProps) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(`/equipment/${equipment.id}`)}
      className="group cursor-pointer rounded-[2px] border border-river-rock/20 bg-linen p-5 transition-all duration-200 hover:border-aged-gold/50"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-semibold text-text-primary">
            {equipment.name}
          </h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Badge variant={TYPE_VARIANTS[equipment.type]}>
              {TYPE_LABELS[equipment.type]}
            </Badge>
            <Badge variant={STATUS_VARIANTS[equipment.status]}>
              {STATUS_LABELS[equipment.status]}
            </Badge>
          </div>
        </div>
        <span className="font-mono-upstream text-xs text-text-secondary">
          max {equipment.max_per_day}/day
        </span>
      </div>

      <div className="mt-4 border-t border-river-rock/10 pt-4">
        <UsageBar used={equipment.todayUsage} max={equipment.max_per_day} />
      </div>
    </div>
  );
}
