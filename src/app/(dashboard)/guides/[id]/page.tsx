import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getGuideById } from "@/lib/queries/guides";
import type { BookingStatus } from "@/types/database";
import { PageHeader } from "@/components/ui/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { GuideDetailActions } from "../_components/guide-detail-actions";
import { GuideAvailabilityMini } from "../_components/guide-availability-mini";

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
  });
}

export default async function GuideDetailPage({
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

  const guide = await getGuideById(supabase, id);

  if (!guide) notFound();

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/guides">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" strokeWidth={1.5} />
            Guides
          </Button>
        </Link>
      </div>

      <PageHeader
        title={guide.name}
        subtitle={
          guide.specialties.length > 0
            ? guide.specialties.join(" · ")
            : undefined
        }
        actions={<GuideDetailActions guide={guide} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Profile Card */}
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-5">
                <Avatar name={guide.name} size="lg" />
                <div className="flex-1 space-y-3">
                  {guide.bio && (
                    <p className="text-sm leading-relaxed text-text-secondary">
                      {guide.bio}
                    </p>
                  )}

                  {guide.specialties.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {guide.specialties.map((spec) => (
                        <Badge key={spec} variant="default">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Assignments */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Upcoming Assignments</CardTitle>
                <Badge variant="gold">
                  {guide.upcomingAssignments.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {guide.upcomingAssignments.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No upcoming assignments
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Water</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {guide.upcomingAssignments.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell mono>{formatDate(a.date)}</TableCell>
                        <TableCell>
                          <Link
                            href={`/bookings/${a.booking_id}`}
                            className="font-medium text-text-primary hover:text-aged-gold"
                          >
                            {a.guest_name}
                          </Link>
                        </TableCell>
                        <TableCell>{a.water_name ?? "—"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={bookingStatusBadge[a.booking_status]}
                          >
                            {a.booking_status.replace("_", " ")}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Recent Assignments */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              {guide.recentAssignments.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No past assignments
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Water</TableHead>
                      <TableHead>Boat</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {guide.recentAssignments.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell mono>{formatDate(a.date)}</TableCell>
                        <TableCell>
                          <Link
                            href={`/bookings/${a.booking_id}`}
                            className="font-medium text-text-primary hover:text-aged-gold"
                          >
                            {a.guest_name}
                          </Link>
                        </TableCell>
                        <TableCell>{a.water_name ?? "—"}</TableCell>
                        <TableCell>{a.boat_name ?? "—"}</TableCell>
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
              <Badge variant={guide.active ? "success" : "default"}>
                {guide.active ? "Active" : "Inactive"}
              </Badge>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Assignments (30d)
                  </span>
                  <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                    {guide.stats.total_assignments_30d}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Season Total
                  </span>
                  <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                    {guide.stats.total_assignments_season}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Unique Guests
                  </span>
                  <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                    {guide.stats.unique_guests}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pay Structure */}
          <Card>
            <CardHeader>
              <CardTitle>Pay Structure</CardTitle>
            </CardHeader>
            <CardContent>
              {guide.pay_rate && guide.pay_type ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="small-caps text-xs text-text-secondary">
                      Type
                    </span>
                    <span className="text-sm font-medium capitalize text-text-primary">
                      {guide.pay_type === "flat"
                        ? "Flat rate"
                        : "Percentage"}
                    </span>
                  </div>
                  <div className="h-px bg-river-rock/10" />
                  <div className="flex items-center justify-between">
                    <span className="small-caps text-xs text-text-secondary">
                      Rate
                    </span>
                    <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                      {guide.pay_type === "flat"
                        ? `$${guide.pay_rate}/day`
                        : `${guide.pay_rate}%`}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-text-secondary">
                  Not configured
                </p>
              )}
            </CardContent>
          </Card>

          {/* Availability Calendar */}
          <Card>
            <CardHeader>
              <CardTitle>Availability (Next 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <GuideAvailabilityMini
                guideId={guide.id}
                availability={guide.availability}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
