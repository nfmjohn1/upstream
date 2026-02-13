"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Check,
  CheckCircle,
  LogIn,
  LogOut,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { updateBookingStatus } from "@/lib/actions/bookings";
import type { BookingStatus } from "@/types/database";

interface TransitionOption {
  value: BookingStatus;
  label: string;
  icon: typeof Check;
  color: string;
}

const TRANSITION_MAP: Record<BookingStatus, TransitionOption[]> = {
  inquiry: [
    { value: "confirmed", label: "Confirm", icon: Check, color: "text-success" },
    { value: "cancelled", label: "Cancel", icon: XCircle, color: "text-danger" },
  ],
  confirmed: [
    { value: "checked_in", label: "Check In", icon: LogIn, color: "text-info" },
    { value: "cancelled", label: "Cancel", icon: XCircle, color: "text-danger" },
  ],
  checked_in: [
    { value: "checked_out", label: "Check Out", icon: LogOut, color: "text-warning" },
  ],
  checked_out: [
    { value: "completed", label: "Complete", icon: CheckCircle, color: "text-success" },
  ],
  completed: [],
  cancelled: [],
};

interface BookingStatusActionProps {
  bookingId: string;
  currentStatus: BookingStatus;
}

export function BookingStatusAction({
  bookingId,
  currentStatus,
}: BookingStatusActionProps) {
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

  const options = TRANSITION_MAP[currentStatus];

  if (options.length === 0) return null;

  async function handleTransition(status: BookingStatus) {
    setLoading(true);
    const result = await updateBookingStatus(bookingId, status);
    setLoading(false);
    setOpen(false);
    if ("error" in result) {
      console.error("Status transition failed:", result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        disabled={loading}
        className="small-caps flex items-center gap-1 rounded-[2px] border border-river-rock/30 px-2.5 py-1.5 text-xs text-text-secondary transition-colors hover:border-aged-gold hover:text-aged-gold disabled:opacity-50"
      >
        {loading ? "Updating..." : "Actions"}
        <ChevronDown className="h-3 w-3" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-[2px] border border-river-rock/20 bg-parchment shadow-md">
          {options.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleTransition(opt.value)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-linen"
              >
                <Icon
                  className={cn("h-3.5 w-3.5", opt.color)}
                  strokeWidth={1.5}
                />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
