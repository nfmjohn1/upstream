"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, BedDouble, Wrench, Sparkles, Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { updateRoomStatus } from "@/lib/actions/rooms";
import type { RoomStatus } from "@/types/database";

const STATUS_OPTIONS: {
  value: RoomStatus;
  label: string;
  icon: typeof BedDouble;
  color: string;
}[] = [
  { value: "available", label: "Available", icon: BedDouble, color: "text-success" },
  { value: "cleaning", label: "Cleaning", icon: Sparkles, color: "text-warning" },
  { value: "maintenance", label: "Maintenance", icon: Wrench, color: "text-danger" },
];

interface RoomStatusActionProps {
  roomId: string;
  currentStatus: RoomStatus;
  className?: string;
}

export function RoomStatusAction({ roomId, currentStatus, className }: RoomStatusActionProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleStatusChange(status: RoomStatus) {
    if (status === currentStatus) {
      setOpen(false);
      return;
    }
    setLoading(true);
    const result = await updateRoomStatus(roomId, status);
    setLoading(false);
    setOpen(false);
    if ("error" in result) {
      console.error("Status update failed:", result.error);
      return;
    }
    router.refresh();
  }

  // Don't show dropdown for occupied rooms — that status is managed by bookings
  if (currentStatus === "occupied") {
    return null;
  }

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        disabled={loading}
        className="small-caps flex items-center gap-1 rounded-[2px] border border-river-rock/30 px-2.5 py-1.5 text-xs text-text-secondary transition-colors hover:border-aged-gold hover:text-aged-gold disabled:opacity-50"
      >
        {loading ? "Updating..." : "Status"}
        <ChevronDown className="h-3 w-3" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-[2px] border border-river-rock/20 bg-parchment shadow-md">
          {STATUS_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isActive = opt.value === currentStatus;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStatusChange(opt.value);
                }}
                className={cn(
                  "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-linen",
                  isActive && "bg-linen",
                )}
              >
                <Icon className={cn("h-3.5 w-3.5", opt.color)} strokeWidth={1.5} />
                <span className="flex-1">{opt.label}</span>
                {isActive && <Check className="h-3.5 w-3.5 text-aged-gold" strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
