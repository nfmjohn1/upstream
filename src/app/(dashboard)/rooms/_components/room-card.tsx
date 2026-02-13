"use client";

import { useRouter } from "next/navigation";
import { BedDouble, Wrench, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { RoomStatusAction } from "./room-status-action";
import type { RoomWithOccupant } from "@/lib/queries/rooms";
import type { RoomStatus } from "@/types/database";

const statusConfig: Record<
  RoomStatus,
  { label: string; variant: "success" | "warning" | "danger" | "info"; icon: typeof BedDouble }
> = {
  available: { label: "Available", variant: "success", icon: BedDouble },
  occupied: { label: "Occupied", variant: "info", icon: BedDouble },
  maintenance: { label: "Maintenance", variant: "danger", icon: Wrench },
  cleaning: { label: "Cleaning", variant: "warning", icon: Sparkles },
};

interface RoomCardProps {
  room: RoomWithOccupant;
}

export function RoomCard({ room }: RoomCardProps) {
  const router = useRouter();
  const config = statusConfig[room.status];

  return (
    <div
      onClick={() => router.push(`/rooms/${room.id}`)}
      className={cn(
        "group cursor-pointer rounded-[2px] border bg-linen p-5 transition-all duration-200",
        room.status === "occupied"
          ? "border-info/30"
          : room.status === "available"
            ? "border-success/30"
            : "border-river-rock/20",
        "hover:border-aged-gold/50",
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-base font-semibold text-text-primary">
            {room.name}
          </h3>
          <p className="small-caps mt-0.5 text-xs text-text-secondary">
            {room.type} &middot; Sleeps {room.capacity}
          </p>
        </div>
        <Badge variant={config.variant}>{config.label}</Badge>
      </div>

      <div className="mt-4 border-t border-river-rock/10 pt-4">
        <div className="flex items-baseline justify-between">
          <span className="small-caps text-xs text-text-secondary">
            Nightly Rate
          </span>
          <span className="font-mono-upstream text-lg font-semibold text-text-primary">
            ${room.rate}
          </span>
        </div>
      </div>

      {room.current_guest && (
        <div className="mt-3 rounded-[2px] bg-parchment p-3">
          <p className="text-sm font-medium text-text-primary">
            {room.current_guest}
          </p>
          {room.checkout_date && (
            <p className="font-mono-upstream text-xs text-text-secondary">
              Checkout:{" "}
              {new Date(room.checkout_date + "T12:00:00").toLocaleDateString(
                "en-US",
                { month: "short", day: "numeric" },
              )}
            </p>
          )}
        </div>
      )}

      <div className="mt-3 flex justify-end">
        <RoomStatusAction roomId={room.id} currentStatus={room.status} />
      </div>
    </div>
  );
}
