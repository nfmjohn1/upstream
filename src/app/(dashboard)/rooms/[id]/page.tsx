import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BedDouble, Wrench, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getRoomById } from "@/lib/queries/rooms";
import type { RoomStatus, BookingStatus } from "@/types/database";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { RoomDetailActions } from "../_components/room-detail-actions";

const statusConfig: Record<
  RoomStatus,
  { label: string; variant: "success" | "warning" | "danger" | "info" }
> = {
  available: { label: "Available", variant: "success" },
  occupied: { label: "Occupied", variant: "info" },
  maintenance: { label: "Maintenance", variant: "danger" },
  cleaning: { label: "Cleaning", variant: "warning" },
};

const bookingStatusBadge: Record<
  BookingStatus,
  "warning" | "success" | "info" | "default" | "danger"
> = {
  inquiry: "warning",
  confirmed: "success",
  checked_in: "info",
  checked_out: "default",
  completed: "default",
  cancelled: "danger",
};

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const room = await getRoomById(supabase, id);

  if (!room) notFound();

  const config = statusConfig[room.status];

  // Find current occupant from upcoming bookings (checked_in status)
  const currentOccupant = room.upcomingBookings.find(
    (b) => b.status === "checked_in",
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/rooms">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" strokeWidth={1.5} />
            Rooms
          </Button>
        </Link>
      </div>

      <PageHeader
        title={room.name}
        subtitle={`${room.type.charAt(0).toUpperCase() + room.type.slice(1)} · Sleeps ${room.capacity}`}
        actions={<RoomDetailActions room={room} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Room Details */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {room.description && (
                  <p className="text-sm text-text-secondary">
                    {room.description}
                  </p>
                )}

                {room.amenities.length > 0 && (
                  <div>
                    <span className="small-caps mb-2 block text-xs text-text-secondary">
                      Amenities
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {room.amenities.map((amenity) => (
                        <Badge key={amenity} variant="default">
                          {amenity}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-4 border-t border-river-rock/10 pt-4">
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Nightly Rate
                    </span>
                    <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                      ${room.rate}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Capacity
                    </span>
                    <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                      {room.capacity}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Type
                    </span>
                    <span className="text-sm font-medium capitalize text-text-primary">
                      {room.type}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Bookings */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Upcoming Bookings</CardTitle>
                <Badge variant="gold">{room.upcomingBookings.length}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {room.upcomingBookings.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No upcoming bookings for this room
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Party</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {room.upcomingBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-text-primary">
                              {booking.guest_name}
                            </p>
                            {booking.guest_email && (
                              <p className="text-xs text-text-secondary">
                                {booking.guest_email}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell mono>
                          {formatDateRange(booking.check_in, booking.check_out)}
                        </TableCell>
                        <TableCell mono>{booking.party_size}</TableCell>
                        <TableCell>
                          <Badge
                            variant={bookingStatusBadge[booking.status]}
                          >
                            {booking.status.replace("_", " ")}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Recent Bookings */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              {room.recentBookings.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No past bookings for this room
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {room.recentBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell>
                          <p className="font-medium text-text-primary">
                            {booking.guest_name}
                          </p>
                        </TableCell>
                        <TableCell mono>
                          {formatDateRange(booking.check_in, booking.check_out)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={bookingStatusBadge[booking.status]}
                          >
                            {booking.status.replace("_", " ")}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Badge variant={config.variant}>{config.label}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Quick Facts */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Facts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Nightly Rate
                  </span>
                  <span className="font-mono-upstream text-xl font-semibold text-text-primary">
                    ${room.rate}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Capacity
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    {room.capacity} guests
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Type
                  </span>
                  <span className="font-medium capitalize text-text-primary">
                    {room.type}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Added
                  </span>
                  <span className="font-mono-upstream text-sm text-text-secondary">
                    {formatDate(room.created_at.split("T")[0])}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Occupant */}
          {currentOccupant && (
            <Card>
              <CardHeader>
                <CardTitle>Current Occupant</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="font-medium text-text-primary">
                    {currentOccupant.guest_name}
                  </p>
                  {currentOccupant.guest_email && (
                    <p className="text-sm text-text-secondary">
                      {currentOccupant.guest_email}
                    </p>
                  )}
                  <div className="space-y-2 border-t border-river-rock/10 pt-3">
                    <div className="flex justify-between">
                      <span className="small-caps text-xs text-text-secondary">
                        Check-in
                      </span>
                      <span className="font-mono-upstream text-sm text-text-primary">
                        {formatDate(currentOccupant.check_in)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="small-caps text-xs text-text-secondary">
                        Check-out
                      </span>
                      <span className="font-mono-upstream text-sm text-text-primary">
                        {formatDate(currentOccupant.check_out)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="small-caps text-xs text-text-secondary">
                        Party Size
                      </span>
                      <span className="font-mono-upstream text-sm text-text-primary">
                        {currentOccupant.party_size}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
