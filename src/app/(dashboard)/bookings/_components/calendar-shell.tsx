"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils/cn";
import type { CalendarBooking } from "@/lib/queries/bookings";
import type { BookingStatus } from "@/types/database";

interface CalendarRoom {
  id: string;
  name: string;
  type: string;
  capacity: number;
  rate: number;
}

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

interface CalendarShellProps {
  rooms: CalendarRoom[];
  bookings: CalendarBooking[];
  initialStart: string;
}

export function CalendarShell({
  rooms,
  bookings,
  initialStart,
}: CalendarShellProps) {
  const router = useRouter();
  const today = toDateString(new Date());
  const DAYS = 14;

  // Generate date columns
  const dates: string[] = [];
  for (let i = 0; i < DAYS; i++) {
    dates.push(addDays(initialStart, i));
  }

  const endDate = addDays(initialStart, DAYS);

  function navigate(direction: "prev" | "next" | "today") {
    let newStart: string;
    if (direction === "today") {
      newStart = today;
    } else if (direction === "prev") {
      newStart = addDays(initialStart, -7);
    } else {
      newStart = addDays(initialStart, 7);
    }
    router.push(`/bookings/calendar?start=${newStart}`);
  }

  // Group bookings by room_id
  const bookingsByRoom = new Map<string | null, CalendarBooking[]>();
  for (const b of bookings) {
    const key = b.room_id;
    if (!bookingsByRoom.has(key)) {
      bookingsByRoom.set(key, []);
    }
    bookingsByRoom.get(key)!.push(b);
  }

  // Calculate column positions for a booking
  function getBookingSpan(booking: CalendarBooking): {
    colStart: number;
    colSpan: number;
  } | null {
    // Column indices are 0-based, where 0 = first date
    const startIdx = dates.findIndex((d) => d >= booking.check_in);
    const endIdx = dates.findIndex((d) => d >= booking.check_out);

    let colStart: number;
    let colEnd: number;

    if (booking.check_in < dates[0]) {
      colStart = 0;
    } else {
      colStart = startIdx >= 0 ? startIdx : DAYS;
    }

    if (booking.check_out > dates[DAYS - 1]) {
      colEnd = DAYS;
    } else {
      colEnd = endIdx >= 0 ? endIdx : DAYS;
    }

    if (colStart >= DAYS || colEnd <= 0 || colEnd <= colStart) return null;

    return { colStart, colSpan: colEnd - colStart };
  }

  function renderRoomRow(roomId: string, roomName: string) {
    const roomBookings = bookingsByRoom.get(roomId) ?? [];

    return (
      <div key={roomId} className="contents">
        {/* Room name cell */}
        <div className="sticky left-0 z-10 flex items-center border-b border-r border-river-rock/10 bg-linen px-3 py-2">
          <span className="truncate text-sm font-medium text-text-primary">
            {roomName}
          </span>
        </div>

        {/* Day cells */}
        {dates.map((date) => {
          const isToday = date === today;
          return (
            <div
              key={date}
              className={cn(
                "relative border-b border-r border-river-rock/10",
                isToday && "bg-aged-gold/5",
              )}
            >
              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/bookings/new?room=${roomId}&date=${date}`,
                  )
                }
                className="absolute inset-0 z-0"
                title={`New booking: ${roomName}, ${date}`}
              />
            </div>
          );
        })}

        {/* Booking blocks overlaid on the row */}
        {roomBookings.map((booking) => {
          const span = getBookingSpan(booking);
          if (!span) return null;

          const colors = STATUS_COLORS[booking.status];

          return (
            <div
              key={booking.id}
              className={cn(
                "pointer-events-auto absolute z-10 mx-0.5 my-1 flex cursor-pointer items-center overflow-hidden rounded-[2px] border-l-[3px] px-1.5 py-0.5 text-xs transition-opacity hover:opacity-80",
                colors.bg,
                colors.border,
                colors.text,
              )}
              style={{
                gridColumn: `${span.colStart + 2} / ${span.colStart + span.colSpan + 2}`,
              }}
              onClick={() => router.push(`/bookings/${booking.id}`)}
              title={`${booking.guest_name} · ${booking.check_in} → ${booking.check_out}`}
            >
              <span className="truncate font-medium">
                {booking.guest_name}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  const unassignedBookings = bookingsByRoom.get(null) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Room Calendar"
        subtitle={formatRangeLabel(initialStart, addDays(initialStart, DAYS - 1))}
        actions={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => navigate("prev")}>
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate("today")}>
                Today
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate("next")}>
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </div>
            <Link href="/bookings">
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
          className="relative grid min-w-[1000px]"
          style={{
            gridTemplateColumns: `160px repeat(${DAYS}, minmax(60px, 1fr))`,
          }}
        >
          {/* Header row */}
          <div className="sticky left-0 z-20 border-b border-r border-river-rock/20 bg-linen px-3 py-2">
            <span className="small-caps text-xs text-text-secondary">
              Room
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

          {/* Room rows */}
          {rooms.map((room) => (
            <div key={room.id} className="contents">
              {/* Room name */}
              <div className="sticky left-0 z-10 flex items-center border-b border-r border-river-rock/10 bg-linen px-3 py-3">
                <div>
                  <p className="truncate text-sm font-medium text-text-primary">
                    {room.name}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {room.type} · {room.capacity}
                  </p>
                </div>
              </div>

              {/* Day cells */}
              {dates.map((date) => {
                const isToday = date === today;
                const isWeekend =
                  new Date(date + "T12:00:00").getDay() === 0 ||
                  new Date(date + "T12:00:00").getDay() === 6;

                // Find if this cell is the start of a booking
                const bookingStart = (bookingsByRoom.get(room.id) ?? []).find(
                  (b) => {
                    const effectiveStart =
                      b.check_in < dates[0] ? dates[0] : b.check_in;
                    return effectiveStart === date;
                  },
                );

                // Find if this cell is occupied (mid-booking)
                const isOccupied = (bookingsByRoom.get(room.id) ?? []).some(
                  (b) => b.check_in <= date && b.check_out > date,
                );

                if (bookingStart) {
                  const span = getBookingSpan(bookingStart);
                  if (!span) {
                    return (
                      <div
                        key={date}
                        className={cn(
                          "border-b border-r border-river-rock/10",
                          isToday && "bg-aged-gold/5",
                          isWeekend && !isToday && "bg-river-rock/5",
                        )}
                      />
                    );
                  }

                  const colors = STATUS_COLORS[bookingStart.status];

                  return (
                    <div
                      key={date}
                      className={cn(
                        "relative border-b border-r border-river-rock/10",
                        isToday && "bg-aged-gold/5",
                        isWeekend && !isToday && "bg-river-rock/5",
                      )}
                      style={{
                        gridColumn: `span ${span.colSpan}`,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          router.push(`/bookings/${bookingStart.id}`)
                        }
                        className={cn(
                          "absolute inset-x-0.5 inset-y-1 flex items-center overflow-hidden rounded-[2px] border-l-[3px] px-2 text-xs transition-opacity hover:opacity-80",
                          colors.bg,
                          colors.border,
                          colors.text,
                        )}
                        title={`${bookingStart.guest_name} · ${bookingStart.check_in} → ${bookingStart.check_out}`}
                      >
                        <span className="truncate font-medium">
                          {bookingStart.guest_name}
                        </span>
                        {span.colSpan > 2 && (
                          <span className="ml-1 truncate text-[10px] opacity-70">
                            ({bookingStart.party_size})
                          </span>
                        )}
                      </button>
                    </div>
                  );
                }

                // Skip cells that are part of a multi-day span (already consumed by gridColumn span)
                if (isOccupied) {
                  return null;
                }

                // Empty cell — clickable to create new booking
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
                        router.push(
                          `/bookings/new?room=${room.id}&date=${date}`,
                        )
                      }
                      className="h-full w-full"
                      title={`New booking: ${room.name}, ${date}`}
                    />
                  </div>
                );
              })}
            </div>
          ))}

          {/* Unassigned row */}
          {unassignedBookings.length > 0 && (
            <div className="contents">
              <div className="sticky left-0 z-10 flex items-center border-b border-r border-river-rock/10 bg-river-rock/10 px-3 py-3">
                <p className="small-caps text-xs text-text-secondary">
                  Unassigned
                </p>
              </div>
              {dates.map((date) => {
                const isToday = date === today;

                const bookingStart = unassignedBookings.find((b) => {
                  const effectiveStart =
                    b.check_in < dates[0] ? dates[0] : b.check_in;
                  return effectiveStart === date;
                });

                const isOccupied = unassignedBookings.some(
                  (b) => b.check_in <= date && b.check_out > date,
                );

                if (bookingStart) {
                  const span = getBookingSpan(bookingStart);
                  if (!span) {
                    return (
                      <div
                        key={date}
                        className="border-b border-r border-river-rock/10"
                      />
                    );
                  }
                  const colors = STATUS_COLORS[bookingStart.status];
                  return (
                    <div
                      key={date}
                      className={cn(
                        "relative border-b border-r border-river-rock/10",
                        isToday && "bg-aged-gold/5",
                      )}
                      style={{ gridColumn: `span ${span.colSpan}` }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          router.push(`/bookings/${bookingStart.id}`)
                        }
                        className={cn(
                          "absolute inset-x-0.5 inset-y-1 flex items-center overflow-hidden rounded-[2px] border-l-[3px] px-2 text-xs transition-opacity hover:opacity-80",
                          colors.bg,
                          colors.border,
                          colors.text,
                        )}
                        title={`${bookingStart.guest_name} (unassigned)`}
                      >
                        <span className="truncate font-medium">
                          {bookingStart.guest_name}
                        </span>
                      </button>
                    </div>
                  );
                }

                if (isOccupied) return null;

                return (
                  <div
                    key={date}
                    className={cn(
                      "border-b border-r border-river-rock/10",
                      isToday && "bg-aged-gold/5",
                    )}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
        <span className="small-caps font-medium">Status:</span>
        {(
          [
            { status: "inquiry", label: "Inquiry" },
            { status: "confirmed", label: "Confirmed" },
            { status: "checked_in", label: "Checked In" },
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
    </div>
  );
}
