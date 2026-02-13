import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  AlertTriangle,
  Fish,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getGuestById } from "@/lib/queries/guests";
import type { BookingStatus } from "@/types/database";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { GuestDetailActions } from "../_components/guest-detail-actions";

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

const skillLevelLabel: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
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

export default async function GuestDetailPage({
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

  const guest = await getGuestById(supabase, id);

  if (!guest) notFound();

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/guests">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" strokeWidth={1.5} />
            Guests
          </Button>
        </Link>
      </div>

      <PageHeader
        title={guest.name}
        subtitle={
          guest.trip_count > 0
            ? `${guest.trip_count} trip${guest.trip_count !== 1 ? "s" : ""} · $${guest.lifetime_value.toLocaleString()} lifetime value`
            : "New guest"
        }
        actions={<GuestDetailActions guest={guest} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column — Main Content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Contact & Preferences */}
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Contact row */}
                <div className="flex flex-wrap gap-6">
                  {guest.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail
                        className="h-4 w-4 text-river-rock"
                        strokeWidth={1.5}
                      />
                      <a
                        href={`mailto:${guest.email}`}
                        className="text-aged-gold hover:underline"
                      >
                        {guest.email}
                      </a>
                    </div>
                  )}
                  {guest.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone
                        className="h-4 w-4 text-river-rock"
                        strokeWidth={1.5}
                      />
                      <span className="font-mono-upstream">{guest.phone}</span>
                    </div>
                  )}
                  {guest.address && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin
                        className="h-4 w-4 text-river-rock"
                        strokeWidth={1.5}
                      />
                      <span>{guest.address}</span>
                    </div>
                  )}
                </div>

                {/* Preferences grid */}
                <div className="grid grid-cols-2 gap-4 border-t border-river-rock/10 pt-4 sm:grid-cols-4">
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Skill Level
                    </span>
                    <span className="text-sm font-medium text-text-primary">
                      {guest.skill_level
                        ? skillLevelLabel[guest.skill_level]
                        : "—"}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Dietary
                    </span>
                    <span className="text-sm text-text-primary">
                      {guest.dietary || "None"}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Allergies
                    </span>
                    <span className="text-sm text-text-primary">
                      {guest.allergies || "None"}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Gear Needs
                    </span>
                    <span className="text-sm text-text-primary">
                      {guest.gear_needs || "None"}
                    </span>
                  </div>
                </div>

                {/* Emergency contact */}
                {(guest.emergency_contact || guest.emergency_phone) && (
                  <div className="border-t border-river-rock/10 pt-4">
                    <div className="flex items-center gap-2 text-sm">
                      <AlertTriangle
                        className="h-4 w-4 text-warning"
                        strokeWidth={1.5}
                      />
                      <span className="small-caps text-xs text-text-secondary">
                        Emergency Contact
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-text-primary">
                      {guest.emergency_contact}
                      {guest.emergency_phone && (
                        <span className="ml-2 font-mono-upstream text-text-secondary">
                          {guest.emergency_phone}
                        </span>
                      )}
                    </p>
                  </div>
                )}

                {/* Notes */}
                {guest.notes && (
                  <div className="border-t border-river-rock/10 pt-4">
                    <span className="small-caps mb-1 block text-xs text-text-secondary">
                      Notes
                    </span>
                    <p className="whitespace-pre-wrap text-sm text-text-primary">
                      {guest.notes}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Trip History */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Trip History</CardTitle>
                <Badge variant="gold">{guest.trips.length}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {guest.trips.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8">
                  <Fish
                    className="h-8 w-8 text-river-rock/40"
                    strokeWidth={1}
                  />
                  <p className="text-sm text-text-secondary">
                    No trips on record yet
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Dates</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Package</TableHead>
                      <TableHead align="center">Party</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead align="right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {guest.trips.map((trip) => (
                      <TableRow key={trip.id}>
                        <TableCell mono>
                          {formatDateRange(trip.check_in, trip.check_out)}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {trip.room_name ?? "—"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {trip.package_name ?? "—"}
                          </span>
                        </TableCell>
                        <TableCell align="center" mono>
                          {trip.party_size}
                        </TableCell>
                        <TableCell>
                          <Badge variant={bookingStatusBadge[trip.status]}>
                            {trip.status.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell align="right" mono>
                          ${trip.total_amount.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column — Sidebar */}
        <div className="space-y-6">
          {/* Avatar & Tags */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center gap-4">
                <Avatar name={guest.name} size="lg" />
                {guest.tags.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-2">
                    {guest.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant={tag === "VIP" ? "gold" : "default"}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Lifetime Value
                  </span>
                  <span className="font-mono-upstream text-xl font-semibold text-text-primary">
                    {guest.lifetime_value > 0
                      ? `$${guest.lifetime_value.toLocaleString()}`
                      : "—"}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Total Trips
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    {guest.trip_count}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Last Visit
                  </span>
                  <span className="font-mono-upstream text-sm text-text-secondary">
                    {guest.last_visit
                      ? formatDate(guest.last_visit)
                      : "—"}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Member Since
                  </span>
                  <span className="font-mono-upstream text-sm text-text-secondary">
                    {formatDate(guest.created_at.split("T")[0])}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* New Booking CTA */}
          <Card>
            <CardContent className="pt-6">
              <Link href="/bookings/new">
                <Button variant="outline" className="w-full">
                  <Fish
                    className="mr-2 h-4 w-4"
                    strokeWidth={1.5}
                  />
                  New Booking
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
