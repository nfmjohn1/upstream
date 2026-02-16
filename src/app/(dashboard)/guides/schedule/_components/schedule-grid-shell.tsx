"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  List,
  DollarSign,
  CalendarRange,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";
import { AssignmentModal } from "./assignment-modal";
import { AvailabilityPopover } from "./availability-popover";
import { BulkAvailabilityModal } from "./bulk-availability-modal";
import type {
  GuideGridRow,
  GuideGridAssignment,
  GuideGridAvailability,
} from "@/lib/queries/guides";
import type {
  BookingStatus,
  GuideAvailabilityStatus,
} from "@/types/database";

const DAYS = 14;

const STATUS_COLORS: Record<
  BookingStatus,
  { bg: string; border: string; text: string }
> = {
  inquiry: {
    bg: "bg-amber-100",
    border: "border-l-amber-500",
    text: "text-amber-900",
  },
  confirmed: {
    bg: "bg-emerald-100",
    border: "border-l-emerald-500",
    text: "text-emerald-900",
  },
  checked_in: {
    bg: "bg-blue-100",
    border: "border-l-blue-500",
    text: "text-blue-900",
  },
  checked_out: {
    bg: "bg-stone-100",
    border: "border-l-stone-400",
    text: "text-stone-700",
  },
  completed: {
    bg: "bg-stone-100",
    border: "border-l-stone-400",
    text: "text-stone-700",
  },
  cancelled: {
    bg: "bg-red-100",
    border: "border-l-red-400",
    text: "text-red-700",
  },
};

const AVAIL_COLORS: Record<
  GuideAvailabilityStatus,
  { bg: string; label: string }
> = {
  available: { bg: "", label: "" },
  off: { bg: "bg-river-rock/15", label: "Off" },
  vacation: { bg: "bg-blue-50", label: "Vacation" },
  sick: { bg: "bg-red-50", label: "Sick" },
};

function addDays(dateStr: string, n: number): string {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
}

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

function formatHeaderDate(dateStr: string): { day: string; num: number } {
  const d = new Date(dateStr + "T12:00:00");
  const day = d.toLocaleDateString("en-US", { weekday: "short" });
  return { day, num: d.getDate() };
}

function formatRangeLabel(start: string, end: string): string {
  const s = new Date(start + "T12:00:00");
  const e = new Date(end + "T12:00:00");
  const sMonth = s.toLocaleDateString("en-US", { month: "short" });
  const eMonth = e.toLocaleDateString("en-US", { month: "short" });
  if (s.getMonth() === e.getMonth()) {
    return `${sMonth} ${s.getDate()} – ${e.getDate()}, ${s.getFullYear()}`;
  }
  return `${sMonth} ${s.getDate()} – ${eMonth} ${e.getDate()}, ${e.getFullYear()}`;
}

interface ScheduleGridShellProps {
  guides: GuideGridRow[];
  assignments: GuideGridAssignment[];
  availability: GuideGridAvailability[];
  waters: { id: string; name: string }[];
  boats: { id: string; name: string }[];
  tripTypes: { id: string; name: string }[];
  initialStart: string;
}

export function ScheduleGridShell({
  guides,
  assignments,
  availability,
  waters,
  boats,
  tripTypes,
  initialStart,
}: ScheduleGridShellProps) {
  const router = useRouter();
  const today = toDateString(new Date());

  const [assignmentTarget, setAssignmentTarget] = useState<{
    guideId: string;
    date: string;
  } | null>(null);
  const [availTarget, setAvailTarget] = useState<{
    guideId: string;
    date: string;
    anchorEl: HTMLElement;
  } | null>(null);
  const [showBulk, setShowBulk] = useState(false);

  // Generate date columns
  const dates: string[] = [];
  for (let i = 0; i < DAYS; i++) {
    dates.push(addDays(initialStart, i));
  }

  function navigate(direction: "prev" | "next" | "today") {
    let newStart: string;
    if (direction === "today") {
      newStart = today;
    } else if (direction === "prev") {
      newStart = addDays(initialStart, -7);
    } else {
      newStart = addDays(initialStart, 7);
    }
    router.push(`/guides/schedule?start=${newStart}`);
  }

  // Build lookup maps
  const assignmentMap = new Map<string, GuideGridAssignment>();
  for (const a of assignments) {
    assignmentMap.set(`${a.guide_id}_${a.date}`, a);
  }

  const availMap = new Map<string, GuideAvailabilityStatus>();
  for (const a of availability) {
    availMap.set(`${a.guide_id}_${a.date}`, a.status);
  }

  function handleCellClick(guideId: string, date: string) {
    const assignment = assignmentMap.get(`${guideId}_${date}`);
    if (assignment) {
      // Navigate to the booking
      router.push(`/bookings/${assignment.booking_id}`);
    } else {
      // Open assignment modal
      setAssignmentTarget({ guideId, date });
    }
  }

  function handleCellContextMenu(
    e: React.MouseEvent<HTMLButtonElement>,
    guideId: string,
    date: string,
  ) {
    e.preventDefault();
    setAvailTarget({ guideId, date, anchorEl: e.currentTarget });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guide Schedule"
        subtitle={formatRangeLabel(
          initialStart,
          addDays(initialStart, DAYS - 1),
        )}
        actions={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("prev")}
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("today")}
              >
                Today
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("next")}
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowBulk(true)}
            >
              <CalendarRange className="mr-2 h-4 w-4" strokeWidth={1.5} />
              Set Availability
            </Button>
            <Link href="/guides/payroll">
              <Button variant="outline" size="sm">
                <DollarSign className="mr-2 h-4 w-4" strokeWidth={1.5} />
                Payroll
              </Button>
            </Link>
            <Link href="/guides">
              <Button variant="outline" size="sm">
                <List className="mr-2 h-4 w-4" strokeWidth={1.5} />
                List View
              </Button>
            </Link>
          </div>
        }
      />

      <div className="overflow-x-auto rounded-[2px] border border-river-rock/20 bg-parchment">
        <div
          className="relative grid min-w-[1100px]"
          style={{
            gridTemplateColumns: `180px repeat(${DAYS}, minmax(65px, 1fr))`,
          }}
        >
          {/* Header row */}
          <div className="sticky left-0 z-20 border-b border-r border-river-rock/20 bg-linen px-3 py-2">
            <span className="small-caps text-xs text-text-secondary">
              Guide
            </span>
          </div>
          {dates.map((date) => {
            const { day, num } = formatHeaderDate(date);
            const isToday = date === today;
            const isWeekend =
              new Date(date + "T12:00:00").getDay() === 0 ||
              new Date(date + "T12:00:00").getDay() === 6;
            return (
              <div
                key={date}
                className={cn(
                  "border-b border-r border-river-rock/20 px-1 py-2 text-center",
                  isToday && "bg-aged-gold/10",
                  isWeekend && !isToday && "bg-river-rock/5",
                )}
              >
                <p
                  className={cn(
                    "text-xs",
                    isToday
                      ? "font-semibold text-aged-gold"
                      : "text-text-secondary",
                  )}
                >
                  {day}
                </p>
                <p
                  className={cn(
                    "font-mono-upstream text-sm",
                    isToday
                      ? "font-bold text-aged-gold"
                      : "text-text-primary",
                  )}
                >
                  {num}
                </p>
              </div>
            );
          })}

          {/* Guide rows */}
          {guides.map((guide) => (
            <div key={guide.id} className="contents">
              {/* Guide name cell */}
              <div className="sticky left-0 z-10 flex items-center gap-2 border-b border-r border-river-rock/10 bg-linen px-3 py-3">
                <Avatar name={guide.name} size="sm" />
                <Link
                  href={`/guides/${guide.id}`}
                  className="truncate text-sm font-medium text-text-primary hover:text-aged-gold"
                >
                  {guide.name}
                </Link>
              </div>

              {/* Day cells */}
              {dates.map((date) => {
                const key = `${guide.id}_${date}`;
                const assignment = assignmentMap.get(key);
                const availStatus = availMap.get(key) ?? "available";
                const isToday = date === today;
                const isWeekend =
                  new Date(date + "T12:00:00").getDay() === 0 ||
                  new Date(date + "T12:00:00").getDay() === 6;
                const availColors = AVAIL_COLORS[availStatus];

                if (assignment) {
                  const colors = STATUS_COLORS[assignment.booking_status];
                  return (
                    <div
                      key={date}
                      className={cn(
                        "relative border-b border-r border-river-rock/10",
                        isToday && "bg-aged-gold/5",
                        isWeekend && !isToday && "bg-river-rock/5",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          router.push(`/bookings/${assignment.booking_id}`)
                        }
                        onContextMenu={(e) =>
                          handleCellContextMenu(e, guide.id, date)
                        }
                        className={cn(
                          "absolute inset-x-0.5 inset-y-1 flex flex-col items-start justify-center overflow-hidden rounded-[2px] border-l-[3px] px-1.5 text-[10px] leading-tight transition-opacity hover:opacity-80",
                          colors.bg,
                          colors.border,
                          colors.text,
                        )}
                        title={`${assignment.guest_name}${assignment.water_name ? ` · ${assignment.water_name}` : ""}`}
                      >
                        <span className="truncate font-medium">
                          {assignment.guest_name}
                        </span>
                        {assignment.water_name && (
                          <span className="truncate opacity-70">
                            {assignment.water_name}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                }

                // Not available (off/vacation/sick)
                if (availStatus !== "available") {
                  return (
                    <div
                      key={date}
                      className={cn(
                        "relative border-b border-r border-river-rock/10",
                        availColors.bg,
                        isToday && "ring-1 ring-inset ring-aged-gold/30",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleCellClick(guide.id, date)
                        }
                        onContextMenu={(e) =>
                          handleCellContextMenu(e, guide.id, date)
                        }
                        className="flex h-full w-full items-center justify-center"
                        title={`${guide.name}: ${availColors.label}`}
                      >
                        <span className="small-caps text-[9px] text-text-secondary">
                          {availColors.label}
                        </span>
                      </button>
                    </div>
                  );
                }

                // Available, empty cell
                return (
                  <div
                    key={date}
                    className={cn(
                      "border-b border-r border-river-rock/10 transition-colors hover:bg-aged-gold/5",
                      isToday && "bg-aged-gold/5",
                      isWeekend && !isToday && "bg-river-rock/5",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handleCellClick(guide.id, date)
                      }
                      onContextMenu={(e) =>
                        handleCellContextMenu(e, guide.id, date)
                      }
                      className="h-full w-full"
                      title={`Assign ${guide.name} on ${date}`}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-6 text-xs text-text-secondary">
        <div className="flex items-center gap-4">
          <span className="small-caps font-medium">Booking Status:</span>
          {(
            [
              { status: "confirmed", label: "Confirmed" },
              { status: "checked_in", label: "Checked In" },
              { status: "inquiry", label: "Inquiry" },
            ] as const
          ).map(({ status, label }) => {
            const colors = STATUS_COLORS[status];
            return (
              <span key={status} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "inline-block h-3 w-3 rounded-[1px] border-l-[2px]",
                    colors.bg,
                    colors.border,
                  )}
                />
                {label}
              </span>
            );
          })}
        </div>
        <div className="flex items-center gap-4">
          <span className="small-caps font-medium">Availability:</span>
          {(
            [
              { status: "off", label: "Day Off" },
              { status: "vacation", label: "Vacation" },
              { status: "sick", label: "Sick" },
            ] as const
          ).map(({ status, label }) => (
            <span key={status} className="flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-block h-3 w-3 rounded-[1px]",
                  AVAIL_COLORS[status].bg,
                )}
              />
              {label}
            </span>
          ))}
        </div>
        <p className="text-text-secondary/60">
          Click cell to assign · Right-click to set availability
        </p>
      </div>

      {/* Assignment Modal */}
      <AssignmentModal
        open={!!assignmentTarget}
        onClose={() => setAssignmentTarget(null)}
        guideId={assignmentTarget?.guideId ?? ""}
        date={assignmentTarget?.date ?? ""}
        waters={waters}
        boats={boats}
        tripTypes={tripTypes}
      />

      {/* Availability Popover */}
      <AvailabilityPopover
        open={!!availTarget}
        onClose={() => setAvailTarget(null)}
        guideId={availTarget?.guideId ?? ""}
        date={availTarget?.date ?? ""}
        currentStatus={
          availTarget
            ? availMap.get(`${availTarget.guideId}_${availTarget.date}`) ??
              "available"
            : "available"
        }
      />

      {/* Bulk Availability Modal */}
      <BulkAvailabilityModal
        open={showBulk}
        onClose={() => setShowBulk(false)}
        guides={guides}
      />
    </div>
  );
}
