"use client";

import { useState, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils/cn";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* ---- Types ---- */
interface CalendarProps {
  /** Currently selected date (single mode) */
  selected?: Date | null;
  /** Range selection: start and end */
  rangeStart?: Date | null;
  rangeEnd?: Date | null;
  /** Dates being hovered over for range preview */
  hoverDate?: Date | null;
  /** Called when a date is clicked */
  onSelect?: (date: Date) => void;
  /** Called when hovering over a date (for range preview) */
  onHover?: (date: Date | null) => void;
  /** Disable dates before this */
  minDate?: Date;
  /** Disable dates after this */
  maxDate?: Date;
  /** Custom function to determine if a date is disabled */
  isDateDisabled?: (date: Date) => boolean;
  /** The month to display (controlled) */
  month?: Date;
  /** Called when month changes */
  onMonthChange?: (month: Date) => void;
  className?: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Calendar({
  selected,
  rangeStart,
  rangeEnd,
  hoverDate,
  onSelect,
  onHover,
  minDate,
  maxDate,
  isDateDisabled,
  month: controlledMonth,
  onMonthChange,
  className,
}: CalendarProps) {
  const [internalMonth, setInternalMonth] = useState(
    controlledMonth || selected || new Date(),
  );

  const currentMonth = controlledMonth || internalMonth;

  const setMonth = useCallback(
    (m: Date) => {
      if (onMonthChange) {
        onMonthChange(m);
      } else {
        setInternalMonth(m);
      }
    },
    [onMonthChange],
  );

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart);
    const calEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const isDisabled = useCallback(
    (date: Date) => {
      if (minDate && date < startOfMonth(minDate) && !isSameDay(date, minDate) && date < minDate) return true;
      if (maxDate && date > maxDate) return true;
      return isDateDisabled?.(date) ?? false;
    },
    [minDate, maxDate, isDateDisabled],
  );

  const isInRange = useCallback(
    (date: Date) => {
      if (!rangeStart) return false;
      const end = rangeEnd || hoverDate;
      if (!end) return false;
      const [from, to] =
        rangeStart <= end ? [rangeStart, end] : [end, rangeStart];
      return date >= from && date <= to;
    },
    [rangeStart, rangeEnd, hoverDate],
  );

  const isRangeStart = useCallback(
    (date: Date) => rangeStart && isSameDay(date, rangeStart),
    [rangeStart],
  );

  const isRangeEnd = useCallback(
    (date: Date) => {
      const end = rangeEnd || hoverDate;
      return end ? isSameDay(date, end) : false;
    },
    [rangeEnd, hoverDate],
  );

  return (
    <div className={cn("w-[280px] select-none", className)}>
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => setMonth(subMonths(currentMonth, 1))}
          className="rounded-[2px] p-1 text-text-secondary transition-colors hover:bg-linen hover:text-text-primary"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <span className="font-display text-sm font-semibold tracking-wide text-text-primary">
          {format(currentMonth, "MMMM yyyy")}
        </span>
        <button
          onClick={() => setMonth(addMonths(currentMonth, 1))}
          className="rounded-[2px] p-1 text-text-secondary transition-colors hover:bg-linen hover:text-text-primary"
          aria-label="Next month"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="mb-1 grid grid-cols-7">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="small-caps py-1 text-center text-[10px] font-medium text-text-secondary"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const inCurrentMonth = isSameMonth(day, currentMonth);
          const disabled = isDisabled(day);
          const isSelected = selected && isSameDay(day, selected);
          const today = isToday(day);
          const inRange = isInRange(day);
          const rStart = isRangeStart(day);
          const rEnd = isRangeEnd(day);

          return (
            <button
              key={day.toISOString()}
              disabled={disabled || !inCurrentMonth}
              onClick={() => onSelect?.(day)}
              onMouseEnter={() => onHover?.(day)}
              onMouseLeave={() => onHover?.(null)}
              className={cn(
                "font-mono-upstream relative h-9 w-full text-center text-xs transition-colors duration-100",
                !inCurrentMonth && "invisible",
                inCurrentMonth && !disabled && "hover:bg-linen",
                disabled && "cursor-not-allowed opacity-30",

                // Today indicator
                today &&
                  !isSelected &&
                  !rStart &&
                  !rEnd &&
                  "font-semibold text-aged-gold",

                // Single selection
                isSelected &&
                  !rangeStart &&
                  "rounded-[2px] bg-aged-gold font-semibold text-midnight",

                // Range: in-between
                inRange &&
                  !rStart &&
                  !rEnd &&
                  "bg-aged-gold/10 text-text-primary",

                // Range: start
                rStart && "rounded-l-[2px] bg-aged-gold font-semibold text-midnight",

                // Range: end
                rEnd && !rStart && "rounded-r-[2px] bg-aged-gold font-semibold text-midnight",

                // Default text
                !isSelected &&
                  !rStart &&
                  !rEnd &&
                  !today &&
                  inCurrentMonth &&
                  "text-text-primary",
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export { Calendar, type CalendarProps };
