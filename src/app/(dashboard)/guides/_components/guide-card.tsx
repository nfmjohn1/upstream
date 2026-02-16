"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";
import type { GuideListItem } from "@/lib/queries/guides";
import type { GuideAvailabilityStatus } from "@/types/database";

const statusConfig: Record<
  "on_trip" | GuideAvailabilityStatus,
  { label: string; variant: "success" | "info" | "default" | "warning" | "danger" }
> = {
  on_trip: { label: "On Trip", variant: "success" },
  available: { label: "Available", variant: "info" },
  off: { label: "Day Off", variant: "default" },
  vacation: { label: "Vacation", variant: "warning" },
  sick: { label: "Sick", variant: "danger" },
};

interface GuideCardProps {
  guide: GuideListItem;
}

export function GuideCard({ guide }: GuideCardProps) {
  const router = useRouter();
  const config = statusConfig[guide.today_status];
  const utilization =
    guide.days_available_30 > 0
      ? Math.round((guide.days_booked_30 / guide.days_available_30) * 100)
      : 0;

  return (
    <div
      onClick={() => router.push(`/guides/${guide.id}`)}
      className={cn(
        "group cursor-pointer rounded-[2px] border bg-linen p-5 transition-all duration-200",
        guide.today_status === "on_trip"
          ? "border-success/30"
          : guide.today_status === "available"
            ? "border-info/30"
            : "border-river-rock/20",
        "hover:border-aged-gold/50",
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-4">
        <Avatar name={guide.name} size="lg" />
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-text-primary">
                {guide.name}
              </h3>
              <Badge variant={config.variant} className="mt-1">
                {config.label}
              </Badge>
            </div>
            {!guide.active && (
              <Badge variant="default">Inactive</Badge>
            )}
          </div>
        </div>
      </div>

      {/* Bio */}
      {guide.bio && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {guide.bio}
        </p>
      )}

      {/* Specialties */}
      {guide.specialties.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {guide.specialties.slice(0, 4).map((spec) => (
            <Badge key={spec} variant="default">
              {spec}
            </Badge>
          ))}
          {guide.specialties.length > 4 && (
            <Badge variant="default">+{guide.specialties.length - 4}</Badge>
          )}
        </div>
      )}

      {/* Today's Assignment */}
      {guide.today_water && (
        <div className="mt-4 rounded-[2px] bg-parchment p-3">
          <p className="small-caps text-[10px] font-semibold text-text-secondary">
            Today
          </p>
          <p className="mt-0.5 text-sm font-medium text-text-primary">
            {guide.today_water}
          </p>
          {guide.today_guest && (
            <p className="text-xs text-text-secondary">
              with {guide.today_guest}
            </p>
          )}
        </div>
      )}

      {/* Utilization Bar */}
      <div className="mt-4 border-t border-river-rock/10 pt-4">
        <div className="flex items-center justify-between">
          <span className="small-caps text-xs text-text-secondary">
            Utilization (30d)
          </span>
          <span className="font-mono-upstream text-xs text-text-secondary">
            {guide.days_booked_30}/{guide.days_available_30} days
          </span>
        </div>
        <div className="mt-1.5 h-1.5 rounded-[1px] bg-river-rock/10">
          <div
            className="h-full rounded-[1px] bg-aged-gold"
            style={{ width: `${Math.min(utilization, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
