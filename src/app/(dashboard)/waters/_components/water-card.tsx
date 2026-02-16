"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import type { WaterWithUsage } from "@/lib/queries/waters";

interface WaterCardProps {
  water: WaterWithUsage;
}

function CapacityBar({
  label,
  used,
  max,
}: {
  label: string;
  used: number;
  max: number;
}) {
  const pct = max > 0 ? Math.min((used / max) * 100, 100) : 0;
  const atCapacity = used >= max && max > 0;
  const nearCapacity = pct >= 75 && !atCapacity;

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="small-caps text-xs text-text-secondary">{label}</span>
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

export function WaterCard({ water }: WaterCardProps) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(`/waters/${water.id}`)}
      className="group cursor-pointer rounded-[2px] border border-river-rock/20 bg-linen p-5 transition-all duration-200 hover:border-aged-gold/50"
    >
      <div>
        <h3 className="font-display text-base font-semibold text-text-primary">
          {water.name}
        </h3>
        {water.description && (
          <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
            {water.description}
          </p>
        )}
      </div>

      {water.species.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {water.species.slice(0, 4).map((s) => (
            <Badge key={s} variant="default">
              {s}
            </Badge>
          ))}
          {water.species.length > 4 && (
            <Badge variant="default">+{water.species.length - 4}</Badge>
          )}
        </div>
      )}

      <div className="mt-4 space-y-2 border-t border-river-rock/10 pt-4">
        <CapacityBar
          label="Anglers Today"
          used={water.todayAnglers}
          max={water.max_anglers}
        />
        <CapacityBar
          label="Boats Today"
          used={water.todayBoats}
          max={water.max_boats}
        />
      </div>
    </div>
  );
}
