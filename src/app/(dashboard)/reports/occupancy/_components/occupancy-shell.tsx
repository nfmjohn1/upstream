"use client";

import { useMemo } from "react";
import {
  BedDouble,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { ReportSubNav } from "@/components/reports/report-sub-nav";
import { ReportDateFilter } from "@/components/reports/report-date-filter";
import { CsvExportButton } from "@/components/reports/csv-export-button";
import { cn } from "@/lib/utils/cn";
import { formatPercent, formatDateShort } from "@/lib/utils/format";
import type { OccupancyStats, SeasonalComparison } from "@/lib/queries/reports";

interface OccupancyShellProps {
  data: { occupancy: OccupancyStats; comparison: SeasonalComparison };
  startDate: string;
  endDate: string;
}

function occupancyColor(rate: number): string {
  if (rate >= 80) return "bg-success";
  if (rate >= 50) return "bg-aged-gold";
  if (rate > 0) return "bg-danger/60";
  return "bg-river-rock/20";
}

function occupancyTextColor(rate: number): string {
  if (rate >= 80) return "text-success";
  if (rate >= 50) return "text-aged-gold";
  if (rate > 0) return "text-danger";
  return "text-river-rock";
}

export function OccupancyShell({
  data,
  startDate,
  endDate,
}: OccupancyShellProps) {
  const { occupancy, comparison } = data;

  const dailyCsvColumns = useMemo(
    () => [
      { header: "Date", accessor: (r: (typeof occupancy.dailyRates)[0]) => r.date },
      { header: "Occupied", accessor: (r: (typeof occupancy.dailyRates)[0]) => r.occupied },
      { header: "Total Rooms", accessor: (r: (typeof occupancy.dailyRates)[0]) => r.total },
      { header: "Rate %", accessor: (r: (typeof occupancy.dailyRates)[0]) => r.rate },
    ],
    [],
  );

  const roomCsvColumns = useMemo(
    () => [
      { header: "Room", accessor: (r: (typeof occupancy.byRoom)[0]) => r.room_name },
      { header: "Type", accessor: (r: (typeof occupancy.byRoom)[0]) => r.room_type },
      { header: "Nights Booked", accessor: (r: (typeof occupancy.byRoom)[0]) => r.nights_booked },
      { header: "Total Nights", accessor: (r: (typeof occupancy.byRoom)[0]) => r.total_nights },
      { header: "Rate %", accessor: (r: (typeof occupancy.byRoom)[0]) => r.rate },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Occupancy Report"
        subtitle="Room utilization analysis"
      />

      <ReportSubNav />

      <ReportDateFilter
        startDate={startDate}
        endDate={endDate}
        basePath="/reports/occupancy"
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Current Rate"
          value={formatPercent(occupancy.currentRate)}
          icon={BedDouble}
        />
        <StatCard
          label="Period Average"
          value={formatPercent(occupancy.avgRate)}
          icon={TrendingUp}
          change={
            comparison.occupancyChange !== 0
              ? `${comparison.occupancyChange > 0 ? "+" : ""}${comparison.occupancyChange}% YoY`
              : undefined
          }
          changeType={
            comparison.occupancyChange > 0
              ? "positive"
              : comparison.occupancyChange < 0
                ? "negative"
                : "neutral"
          }
        />
        <StatCard
          label="Peak"
          value={formatPercent(occupancy.peakRate)}
          icon={ArrowUpRight}
          change={formatDateShort(occupancy.peakDate)}
          changeType="neutral"
        />
        <StatCard
          label="Lowest"
          value={formatPercent(occupancy.lowestRate)}
          icon={ArrowDownRight}
          change={formatDateShort(occupancy.lowestDate)}
          changeType="neutral"
        />
      </div>

      {/* Daily occupancy grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Daily Occupancy</CardTitle>
            <CsvExportButton
              data={occupancy.dailyRates}
              columns={dailyCsvColumns}
              filename="occupancy-daily"
            />
          </div>
        </CardHeader>
        <CardContent>
          {occupancy.dailyRates.length === 0 ? (
            <p className="text-sm text-text-secondary">No data.</p>
          ) : occupancy.dailyRates.length <= 45 ? (
            // Bar chart view for shorter ranges
            <div className="space-y-1.5">
              {occupancy.dailyRates.map((d) => (
                <div key={d.date} className="flex items-center gap-3">
                  <span className="font-mono-upstream w-16 text-xs text-text-secondary">
                    {formatDateShort(d.date)}
                  </span>
                  <div className="h-2.5 flex-1 rounded-[1px] bg-river-rock/10">
                    <div
                      className={cn(
                        "h-full rounded-[1px]",
                        occupancyColor(d.rate),
                      )}
                      style={{ width: `${d.rate}%` }}
                    />
                  </div>
                  <span
                    className={cn(
                      "font-mono-upstream w-10 text-right text-xs",
                      occupancyTextColor(d.rate),
                    )}
                  >
                    {d.rate}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            // Heatmap grid for longer ranges
            <div>
              <div className="mb-2 grid grid-cols-7 gap-1">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day) => (
                    <div
                      key={day}
                      className="small-caps text-center text-[10px] text-text-secondary"
                    >
                      {day}
                    </div>
                  ),
                )}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {/* Pad leading empty cells */}
                {Array.from({
                  length: new Date(
                    occupancy.dailyRates[0].date + "T12:00:00",
                  ).getDay(),
                }).map((_, i) => (
                  <div key={`pad-${i}`} className="h-7" />
                ))}
                {occupancy.dailyRates.map((d) => (
                  <div
                    key={d.date}
                    className="flex h-7 items-center justify-center rounded-[1px] text-[10px]"
                    style={{
                      backgroundColor: `rgba(196, 162, 101, ${Math.max(d.rate / 100, 0.05)})`,
                    }}
                    title={`${d.date}: ${d.rate}% (${d.occupied}/${d.total})`}
                  >
                    <span className="font-mono-upstream">
                      {d.rate > 0 ? d.rate : ""}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-text-secondary">
                <span>Low</span>
                <div className="flex gap-0.5">
                  {[10, 30, 50, 70, 90].map((v) => (
                    <div
                      key={v}
                      className="h-3 w-6 rounded-[1px]"
                      style={{
                        backgroundColor: `rgba(196, 162, 101, ${v / 100})`,
                      }}
                    />
                  ))}
                </div>
                <span>High</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Room breakdown */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>By Room</CardTitle>
            <CsvExportButton
              data={occupancy.byRoom}
              columns={roomCsvColumns}
              filename="occupancy-by-room"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Room</TableHead>
                <TableHead>Type</TableHead>
                <TableHead align="right">Nights Booked</TableHead>
                <TableHead align="right">Total</TableHead>
                <TableHead align="right">Rate</TableHead>
                <TableHead>Utilization</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {occupancy.byRoom.map((room) => (
                <TableRow key={room.room_id}>
                  <TableCell className="font-medium">
                    {room.room_name}
                  </TableCell>
                  <TableCell>
                    <Badge variant="default">{room.room_type}</Badge>
                  </TableCell>
                  <TableCell align="right" mono>
                    {room.nights_booked}
                  </TableCell>
                  <TableCell align="right" mono>
                    {room.total_nights}
                  </TableCell>
                  <TableCell align="right" mono>
                    <span className={occupancyTextColor(room.rate)}>
                      {room.rate}%
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="h-2 w-full rounded-[1px] bg-river-rock/10">
                      <div
                        className={cn(
                          "h-full rounded-[1px]",
                          occupancyColor(room.rate),
                        )}
                        style={{ width: `${room.rate}%` }}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {occupancy.byRoom.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center text-text-secondary"
                  >
                    No rooms found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
