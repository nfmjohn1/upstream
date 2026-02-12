"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils/cn";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Calendar } from "./calendar";

interface DatePickerProps {
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  label?: string;
  error?: string;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  displayFormat?: string;
  className?: string;
}

function DatePicker({
  value,
  onChange,
  label,
  error,
  placeholder = "Select date",
  minDate,
  maxDate,
  isDateDisabled,
  displayFormat = "MMM d, yyyy",
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      {label && (
        <label className="small-caps mb-1.5 block text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "font-body flex w-full items-center gap-2 rounded-[2px] border bg-parchment px-3 py-2.5 text-left text-sm transition-colors duration-200",
          "border-river-rock/40 hover:border-river-rock",
          open && "border-aged-gold ring-1 ring-aged-gold/30",
          error && "border-danger",
          !value && "text-river-rock",
          value && "text-text-primary",
        )}
      >
        <CalendarDays className="h-4 w-4 flex-shrink-0 text-text-secondary" strokeWidth={1.5} />
        <span className={cn("flex-1", !value && "text-river-rock")}>
          {value ? format(value, displayFormat) : placeholder}
        </span>
      </button>

      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}

      {open && (
        <div className="absolute left-0 z-50 mt-1 rounded-[2px] border border-river-rock/20 bg-parchment p-3 shadow-sm">
          <Calendar
            selected={value}
            onSelect={(date) => {
              onChange?.(date);
              setOpen(false);
            }}
            minDate={minDate}
            maxDate={maxDate}
            isDateDisabled={isDateDisabled}
          />
        </div>
      )}
    </div>
  );
}

export { DatePicker, type DatePickerProps };
