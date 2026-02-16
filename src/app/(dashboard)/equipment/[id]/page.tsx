import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getEquipmentById } from "@/lib/queries/equipment";
import type { UsageDay } from "@/lib/queries/equipment";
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
import { EquipmentDetailActions } from "../_components/equipment-detail-actions";
import { cn } from "@/lib/utils/cn";
import type { EquipmentType, EquipmentStatus } from "@/types/database";

const TYPE_LABELS: Record<EquipmentType, string> = {
  boat: "Boat",
  rod: "Rod",
  waders: "Waders",
  reel: "Reel",
  other: "Other",
};

const TYPE_VARIANTS: Record<EquipmentType, "info" | "success" | "warning" | "gold" | "default"> = {
  boat: "info",
  rod: "success",
  waders: "warning",
  reel: "gold",
  other: "default",
};

const STATUS_LABELS: Record<EquipmentStatus, string> = {
  available: "Available",
  in_use: "In Use",
  maintenance: "Maintenance",
};

const STATUS_VARIANTS: Record<EquipmentStatus, "success" | "warning" | "danger"> = {
  available: "success",
  in_use: "warning",
  maintenance: "danger",
};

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

function UsageBar({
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

export default async function EquipmentDetailPage({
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

  const item = await getEquipmentById(supabase, id);

  if (!item) notFound();

  const todayUsage: UsageDay = item.usageByDate[0] ?? {
    date: "",
    usage: 0,
  };

  const isBoat = item.type === "boat";

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/equipment">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" strokeWidth={1.5} />
            Equipment
          </Button>
        </Link>
      </div>

      <PageHeader
        title={item.name}
        subtitle={TYPE_LABELS[item.type]}
        actions={<EquipmentDetailActions equipment={item} />}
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
                <div className="flex flex-wrap gap-2">
                  <Badge variant={TYPE_VARIANTS[item.type]}>
                    {TYPE_LABELS[item.type]}
                  </Badge>
                  <Badge variant={STATUS_VARIANTS[item.status]}>
                    {STATUS_LABELS[item.status]}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-river-rock/10 pt-4">
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Max Per Day
                    </span>
                    <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                      {item.max_per_day}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Added
                    </span>
                    <span className="font-mono-upstream text-sm text-text-secondary">
                      {formatDate(item.created_at.split("T")[0])}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 14-Day Usage Grid */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>14-Day Usage</CardTitle>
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
                    <TableHead>Usage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {item.usageByDate.map((day, i) => {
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
                          <UsageBar
                            used={day.usage}
                            max={item.max_per_day}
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
                  {item.upcomingAssignments.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {item.upcomingAssignments.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No upcoming assignments for this equipment
                </p>
              ) : isBoat ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Guide</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Water</TableHead>
                      <TableHead>Trip Type</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {item.upcomingAssignments.map((a) => {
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
                              {a.guide_name ?? "\u2014"}
                            </span>
                          </TableCell>
                          <TableCell>
                            {a.booking_id ? (
                              <Link
                                href={`/bookings/${a.booking_id}`}
                                className="text-aged-gold hover:underline"
                              >
                                {a.guest_name ?? "Unknown"}
                              </Link>
                            ) : (
                              <span className="text-text-secondary">
                                {a.guest_name ?? "\u2014"}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <span className="text-text-secondary">
                              {a.water_name ?? "\u2014"}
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
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Guide</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {item.upcomingAssignments.map((a) => {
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
                            {a.booking_id ? (
                              <Link
                                href={`/bookings/${a.booking_id}`}
                                className="text-aged-gold hover:underline"
                              >
                                {a.guest_name ?? "Unknown"}
                              </Link>
                            ) : (
                              <span className="text-text-secondary">
                                {a.guest_name ?? "\u2014"}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <span className="font-medium text-text-primary">
                              {a.guide_name ?? "\u2014"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="text-text-secondary">
                              {a.notes ?? "\u2014"}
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
                    Type
                  </span>
                  <Badge variant={TYPE_VARIANTS[item.type]}>
                    {TYPE_LABELS[item.type]}
                  </Badge>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Status
                  </span>
                  <Badge variant={STATUS_VARIANTS[item.status]}>
                    {STATUS_LABELS[item.status]}
                  </Badge>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Max / Day
                  </span>
                  <span className="font-mono-upstream text-xl font-semibold text-text-primary">
                    {item.max_per_day}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Added
                  </span>
                  <span className="font-mono-upstream text-sm text-text-secondary">
                    {formatDate(item.created_at.split("T")[0])}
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
                      Assignments
                    </span>
                    <span className="font-mono-upstream text-sm text-text-secondary">
                      {todayUsage.usage} / {item.max_per_day}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-[1px] bg-river-rock/10">
                    <div
                      className={cn(
                        "h-full rounded-[1px] transition-all",
                        todayUsage.usage >= item.max_per_day &&
                          item.max_per_day > 0
                          ? "bg-danger"
                          : todayUsage.usage >=
                                item.max_per_day * 0.75 &&
                              item.max_per_day > 0
                            ? "bg-aged-gold"
                            : "bg-success",
                      )}
                      style={{
                        width: `${item.max_per_day > 0 ? Math.min((todayUsage.usage / item.max_per_day) * 100, 100) : 0}%`,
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
