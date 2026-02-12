"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { cn } from "@/lib/utils/cn";
import { format, addMonths } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Calendar } from "./calendar";

interface DateRange {
  start: Date | null;
  end: Date | null;
}

interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  label?: string;
  error?: string;
  placeholderStart?: string;
  placeholderEnd?: string;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  displayFormat?: string;
  className?: string;
}

function DateRangePicker({
  value = { start: null, end: null },
  onChange,
  label,
  error,
  placeholderStart = "Check-in",
  placeholderEnd = "Check-out",
  minDate,
  maxDate,
  isDateDisabled,
  displayFormat = "MMM d, yyyy",
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [selecting, setSelecting] = useState<"start" | "end">("start");
  const [leftMonth, setLeftMonth] = useState(value.start || new Date());
  const ref = useRef<HTMLDivElement>(null);

  const rightMonth = useMemo(() => addMonths(leftMonth, 1), [leftMonth]);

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

  function handleSelect(date: Date) {
    if (selecting === "start") {
      onChange?.({ start: date, end: null });
      setSelecting("end");
    } else {
      const start = value.start;
      if (start && date >= start) {
        onChange?.({ start, end: date });
        setSelecting("start");
        setOpen(false);
      } else {
        // Clicked before start — reset start
        onChange?.({ start: date, end: null });
        setSelecting("end");
      }
    }
  }

  function formatRange(): string {
    if (value.start && value.end) {
      return `${format(value.start, displayFormat)} — ${format(value.end, displayFormat)}`;
    }
    if (value.start) {
      return `${format(value.start, displayFormat)} — ${placeholderEnd}`;
    }
    return "";
  }

  const displayText = formatRange();

  return (
    <div ref={ref} className={cn("relative", className)}>
      {label && (
        <label className="small-caps mb-1.5 block text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          if (!open) setSelecting("start");
        }}
        className={cn(
          "font-body flex w-full items-center gap-2 rounded-[2px] border bg-parchment px-3 py-2.5 text-left text-sm transition-colors duration-200",
          "border-river-rock/40 hover:border-river-rock",
          open && "border-aged-gold ring-1 ring-aged-gold/30",
          error && "border-danger",
        )}
      >
        <CalendarDays className="h-4 w-4 flex-shrink-0 text-text-secondary" strokeWidth={1.5} />
        {displayText ? (
          <span className="flex-1 text-text-primary">{displayText}</span>
        ) : (
          <span className="flex-1 text-river-rock">
            {placeholderStart} — {placeholderEnd}
          </span>
        )}
      </button>

      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}

      {open && (
        <div className="absolute left-0 z-50 mt-1 rounded-[2px] border border-river-rock/20 bg-parchment p-4 shadow-sm">
          {/* Selection hint */}
          <p className="small-caps mb-3 text-center text-xs text-text-secondary">
            {selecting === "start" ? "Select check-in date" : "Select check-out date"}
          </p>

          <div className="flex gap-6">
            <Calendar
              rangeStart={value.start}
              rangeEnd={value.end}
              hoverDate={selecting === "end" ? hoverDate : null}
              onSelect={handleSelect}
              onHover={setHoverDate}
              month={leftMonth}
              onMonthChange={setLeftMonth}
              minDate={minDate}
              maxDate={maxDate}
              isDateDisabled={isDateDisabled}
            />
            <Calendar
              rangeStart={value.start}
              rangeEnd={value.end}
              hoverDate={selecting === "end" ? hoverDate : null}
              onSelect={handleSelect}
              onHover={setHoverDate}
              month={rightMonth}
              onMonthChange={(m) => setLeftMonth(addMonths(m, -1))}
              minDate={minDate}
              maxDate={maxDate}
              isDateDisabled={isDateDisabled}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export { DateRangePicker, type DateRangePickerProps, type DateRange };
