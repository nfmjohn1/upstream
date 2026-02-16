"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  UserCheck,
  Calendar,
  DollarSign,
  Users,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import type { GuideUtilizationEntry } from "@/lib/queries/reports";

interface GuidesReportShellProps {
  data: {
    entries: GuideUtilizationEntry[];
    summary: {
      avgUtilization: number;
      totalDaysBooked: number;
      totalRevenue: number;
      activeGuides: number;
    };
  };
  startDate: string;
  endDate: string;
}

function utilizationColor(rate: number): string {
  if (rate >= 70) return "bg-success";
  if (rate >= 40) return "bg-aged-gold";
  return "bg-river-rock/40";
}

export function GuidesReportShell({
  data,
  startDate,
  endDate,
}: GuidesReportShellProps) {
  const { entries, summary } = data;

  const csvColumns = useMemo(
    () => [
      { header: "Guide", accessor: (r: GuideUtilizationEntry) => r.guide_name },
      { header: "Days Booked", accessor: (r: GuideUtilizationEntry) => r.days_booked },
      { header: "Days in Range", accessor: (r: GuideUtilizationEntry) => r.days_in_range },
      { header: "Utilization %", accessor: (r: GuideUtilizationEntry) => r.utilization_rate },
      { header: "Revenue", accessor: (r: GuideUtilizationEntry) => r.revenue_generated },
      { header: "Unique Guests", accessor: (r: GuideUtilizationEntry) => r.unique_guests },
    ],
    [],
  );

  const top5 = entries.slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guide Reports"
        subtitle="Utilization & performance analysis"
        actions={
          <Link href={`/guides/payroll?start=${startDate}&end=${endDate}`}>
            <Button variant="outline" size="sm">
              View Payroll
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
          </Link>
        }
      />

      <ReportSubNav />

      <ReportDateFilter
        startDate={startDate}
        endDate={endDate}
        basePath="/reports/guides"
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Avg Utilization"
          value={formatPercent(summary.avgUtilization)}
          icon={UserCheck}
        />
        <StatCard
          label="Total Guide-Days"
          value={summary.totalDaysBooked}
          icon={Calendar}
        />
        <StatCard
          label="Revenue via Guides"
          value={formatCurrency(summary.totalRevenue)}
          icon={DollarSign}
        />
        <StatCard
          label="Active Guides"
          value={summary.activeGuides}
          icon={Users}
        />
      </div>

      {/* Top 5 ranking */}
      {top5.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Guides by Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {top5.map((guide, i) => (
                <div key={guide.guide_id} className="flex items-center gap-3">
                  <span className="font-mono-upstream w-6 text-xs text-text-secondary">
                    #{i + 1}
                  </span>
                  <span className="w-32 truncate text-sm font-medium">
                    {guide.guide_name}
                  </span>
                  <div className="h-3 flex-1 rounded-[1px] bg-river-rock/10">
                    <div
                      className={cn(
                        "h-full rounded-[1px]",
                        utilizationColor(guide.utilization_rate),
                      )}
                      style={{ width: `${guide.utilization_rate}%` }}
                    />
                  </div>
                  <span className="font-mono-upstream w-12 text-right text-xs">
                    {guide.utilization_rate}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Full table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Guide Details</CardTitle>
            <CsvExportButton
              data={entries}
              columns={csvColumns}
              filename="guide-utilization"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guide</TableHead>
                <TableHead align="right">Days Booked</TableHead>
                <TableHead align="right">Days in Range</TableHead>
                <TableHead align="right">Utilization</TableHead>
                <TableHead align="right">Revenue</TableHead>
                <TableHead align="right">Guests</TableHead>
                <TableHead>Performance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((guide) => (
                <TableRow key={guide.guide_id}>
                  <TableCell className="font-medium">
                    {guide.guide_name}
                  </TableCell>
                  <TableCell align="right" mono>
                    {guide.days_booked}
                  </TableCell>
                  <TableCell align="right" mono>
                    {guide.days_in_range}
                  </TableCell>
                  <TableCell align="right" mono>
                    {guide.utilization_rate}%
                  </TableCell>
                  <TableCell align="right" mono>
                    {formatCurrency(guide.revenue_generated)}
                  </TableCell>
                  <TableCell align="right" mono>
                    {guide.unique_guests}
                  </TableCell>
                  <TableCell>
                    <div className="h-2 w-full rounded-[1px] bg-river-rock/10">
                      <div
                        className={cn(
                          "h-full rounded-[1px]",
                          utilizationColor(guide.utilization_rate),
                        )}
                        style={{ width: `${guide.utilization_rate}%` }}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {entries.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center text-text-secondary"
                  >
                    No active guides found.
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
