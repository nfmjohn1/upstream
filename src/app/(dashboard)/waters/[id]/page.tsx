import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getWaterById } from "@/lib/queries/waters";
import type { CapacityDay } from "@/lib/queries/waters";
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
import { WaterDetailActions } from "../_components/water-detail-actions";
import { cn } from "@/lib/utils/cn";

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDayLabel(dateStr: string): { day: string; weekday: string } {
  const d = new Date(dateStr + "T12:00:00");
  return {
    day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
  };
}

function CapacityBar({
  used,
  max,
  compact,
}: {
  used: number;
  max: number;
  compact?: boolean;
}) {
  const pct = max > 0 ? Math.min((used / max) * 100, 100) : 0;
  const atCapacity = used >= max && max > 0;
  const nearCapacity = pct >= 75 && !atCapacity;

  return (
    <div className={cn("flex items-center gap-2", compact ? "w-full" : "")}>
      <div
        className={cn(
          "h-1.5 flex-1 rounded-[1px] bg-river-rock/10",
          compact ? "min-w-[40px]" : "min-w-[60px]",
        )}
      >
        <div
          className={cn(
            "h-full rounded-[1px] transition-all",
            atCapacity
              ? "bg-danger"
              : nearCapacity
                ? "bg-aged-gold"
                : "bg-success",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-mono-upstream text-xs text-text-secondary">
        {used}/{max}
      </span>
    </div>
  );
}

export default async function WaterDetailPage({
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

  const water = await getWaterById(supabase, id);

  if (!water) notFound();

  const todayCapacity: CapacityDay = water.capacityByDate[0] ?? {
    date: "",
    anglers: 0,
    boats: 0,
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/waters">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" strokeWidth={1.5} />
            Waters
          </Button>
        </Link>
      </div>

      <PageHeader
        title={water.name}
        subtitle={
          water.species.length > 0
            ? water.species.join(", ")
            : "No species listed"
        }
        actions={<WaterDetailActions water={water} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Details */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {water.description && (
                  <p className="text-sm text-text-secondary">
                    {water.description}
                  </p>
                )}

                {water.species.length > 0 && (
                  <div>
                    <span className="small-caps mb-2 block text-xs text-text-secondary">
                      Species
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {water.species.map((s) => (
                        <Badge key={s} variant="default">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 border-t border-river-rock/10 pt-4">
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Max Anglers / Day
                    </span>
                    <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                      {water.max_anglers}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Max Boats / Day
                    </span>
                    <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                      {water.max_boats}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 14-Day Capacity Grid */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>14-Day Capacity</CardTitle>
                <div className="flex items-center gap-3 text-xs text-text-secondary">
                  <span className="flex items-center gap-1">
                    <span className="inline-block h-2 w-2 rounded-full bg-success" />
                    Open
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="inline-block h-2 w-2 rounded-full bg-aged-gold" />
                    Near Capacity
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="inline-block h-2 w-2 rounded-full bg-danger" />
                    Full
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Anglers</TableHead>
                    <TableHead>Boats</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {water.capacityByDate.map((day, i) => {
                    const { day: dayLabel, weekday } = formatDayLabel(day.date);
                    const isToday = i === 0;

                    return (
                      <TableRow
                        key={day.date}
                        className={cn(isToday && "bg-aged-gold/5")}
                      >
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "font-mono-upstream text-sm",
                                isToday
                                  ? "font-semibold text-aged-gold"
                                  : "text-text-primary",
                              )}
                            >
                              {dayLabel}
                            </span>
                            <span className="text-xs text-text-secondary">
                              {isToday ? "Today" : weekday}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <CapacityBar
                            used={day.anglers}
                            max={water.max_anglers}
                            compact
                          />
                        </TableCell>
                        <TableCell>
                          <CapacityBar
                            used={day.boats}
                            max={water.max_boats}
                            compact
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Upcoming Assignments */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Upcoming Assignments</CardTitle>
                <Badge variant="gold">
                  {water.upcomingAssignments.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {water.upcomingAssignments.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No upcoming guide assignments for this water
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Guide</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Boat</TableHead>
                      <TableHead>Trip Type</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {water.upcomingAssignments.map((a) => {
                      const { day, weekday } = formatDayLabel(a.date);
                      return (
                        <TableRow key={a.id}>
                          <TableCell>
                            <span className="font-mono-upstream text-sm">
                              {day}
                            </span>
                            <span className="ml-1 text-xs text-text-secondary">
                              {weekday}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium text-text-primary">
                              {a.guide_name}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Link
                              href={`/bookings/${a.booking_id}`}
                              className="text-aged-gold hover:underline"
                            >
                              {a.guest_name}
                            </Link>
                          </TableCell>
                          <TableCell>
                            <span className="text-text-secondary">
                              {a.boat_name ?? "\u2014"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="text-text-secondary">
                              {a.trip_type_name ?? "\u2014"}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Facts */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Facts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Max Anglers
                  </span>
                  <span className="font-mono-upstream text-xl font-semibold text-text-primary">
                    {water.max_anglers}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Max Boats
                  </span>
                  <span className="font-mono-upstream text-xl font-semibold text-text-primary">
                    {water.max_boats}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Species
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    {water.species.length}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Added
                  </span>
                  <span className="font-mono-upstream text-sm text-text-secondary">
                    {formatDate(water.created_at.split("T")[0])}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Today's Usage */}
          <Card>
            <CardHeader>
              <CardTitle>Today&apos;s Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="small-caps text-xs text-text-secondary">
                      Anglers
                    </span>
                    <span className="font-mono-upstream text-sm text-text-secondary">
                      {todayCapacity.anglers} / {water.max_anglers}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-[1px] bg-river-rock/10">
                    <div
                      className={cn(
                        "h-full rounded-[1px] transition-all",
                        todayCapacity.anglers >= water.max_anglers &&
                          water.max_anglers > 0
                          ? "bg-danger"
                          : todayCapacity.anglers >=
                              water.max_anglers * 0.75 &&
                              water.max_anglers > 0
                            ? "bg-aged-gold"
                            : "bg-success",
                      )}
                      style={{
                        width: `${water.max_anglers > 0 ? Math.min((todayCapacity.anglers / water.max_anglers) * 100, 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="small-caps text-xs text-text-secondary">
                      Boats
                    </span>
                    <span className="font-mono-upstream text-sm text-text-secondary">
                      {todayCapacity.boats} / {water.max_boats}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-[1px] bg-river-rock/10">
                    <div
                      className={cn(
                        "h-full rounded-[1px] transition-all",
                        todayCapacity.boats >= water.max_boats &&
                          water.max_boats > 0
                          ? "bg-danger"
                          : todayCapacity.boats >= water.max_boats * 0.75 &&
                              water.max_boats > 0
                            ? "bg-aged-gold"
                            : "bg-success",
                      )}
                      style={{
                        width: `${water.max_boats > 0 ? Math.min((todayCapacity.boats / water.max_boats) * 100, 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
