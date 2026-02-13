"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { BookingStatusBadge } from "./status-badge";
import type { BookingListItem } from "@/lib/queries/bookings";

const TABS = [
  { id: "all", label: "All Bookings" },
  { id: "active", label: "Active" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
];

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

function formatDateRange(checkIn: string, checkOut: string): string {
  const cin = new Date(checkIn + "T12:00:00");
  const cout = new Date(checkOut + "T12:00:00");
  const month = cin.toLocaleDateString("en-US", { month: "short" });
  if (cin.getMonth() === cout.getMonth()) {
    return `${month} ${cin.getDate()}–${cout.getDate()}`;
  }
  const month2 = cout.toLocaleDateString("en-US", { month: "short" });
  return `${month} ${cin.getDate()} – ${month2} ${cout.getDate()}`;
}

interface BookingsShellProps {
  bookings: BookingListItem[];
}

export function BookingsShell({ bookings }: BookingsShellProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const today = toDateString(new Date());

  const filteredBookings = bookings.filter((b) => {
    switch (activeTab) {
      case "active":
        return b.status === "checked_in";
      case "upcoming":
        return (
          ["inquiry", "confirmed"].includes(b.status) && b.check_in > today
        );
      case "past":
        return ["checked_out", "completed", "cancelled"].includes(b.status);
      default:
        return true;
    }
  });

  const activeCount = bookings.filter((b) => b.status === "checked_in").length;
  const upcomingCount = bookings.filter(
    (b) => ["inquiry", "confirmed"].includes(b.status) && b.check_in > today,
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        subtitle={`${activeCount} active, ${upcomingCount} upcoming of ${bookings.length} total`}
        actions={
          <div className="flex gap-3">
            <Link href="/bookings/calendar">
              <Button variant="outline">
                <CalendarDays className="mr-2 h-4 w-4" strokeWidth={1.5} />
                Calendar View
              </Button>
            </Link>
            <Link href="/bookings/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
                New Booking
              </Button>
            </Link>
          </div>
        }
      />

      {bookings.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No bookings yet"
          description="Create your first booking to start managing your lodge reservations."
          actionLabel="New Booking"
          onAction={() => router.push("/bookings/new")}
        />
      ) : (
        <>
          <Tabs
            tabs={TABS}
            activeTab={activeTab}
            onChange={setActiveTab}
          />

          {filteredBookings.length === 0 ? (
            <p className="py-12 text-center text-sm text-text-secondary">
              No bookings in this category
            </p>
          ) : (
            <div className="rounded-[2px] border border-river-rock/20 bg-linen">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead align="center">Party</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead align="right">Total</TableHead>
                    <TableHead align="right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking) => (
                    <TableRow
                      key={booking.id}
                      clickable
                      onClick={() => router.push(`/bookings/${booking.id}`)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={booking.guest_name} size="sm" />
                          <div>
                            <span className="font-medium">
                              {booking.guest_name}
                            </span>
                            {booking.guest_email && (
                              <p className="text-xs text-text-secondary">
                                {booking.guest_email}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {booking.room_name ?? "Unassigned"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono-upstream text-sm">
                          {formatDateRange(booking.check_in, booking.check_out)}
                        </span>
                      </TableCell>
                      <TableCell align="center" mono>
                        {booking.party_size}
                      </TableCell>
                      <TableCell>
                        <BookingStatusBadge status={booking.status} />
                      </TableCell>
                      <TableCell align="right" mono>
                        ${booking.total_amount.toLocaleString()}
                      </TableCell>
                      <TableCell align="right" mono>
                        {booking.balance_due > 0 ? (
                          <span className="text-danger">
                            ${booking.balance_due.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-success">Paid</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
