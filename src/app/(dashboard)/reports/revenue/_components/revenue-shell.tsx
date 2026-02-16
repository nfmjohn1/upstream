"use client";

import { useState, useMemo } from "react";
import { DollarSign, CreditCard, AlertCircle, BarChart3 } from "lucide-react";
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
import { Tabs } from "@/components/ui/tabs";
import { ReportSubNav } from "@/components/reports/report-sub-nav";
import { ReportDateFilter } from "@/components/reports/report-date-filter";
import { CsvExportButton } from "@/components/reports/csv-export-button";
import { cn } from "@/lib/utils/cn";
import { formatCurrency } from "@/lib/utils/format";
import type {
  RevenueSummary,
  RevenueByMonth,
  RevenueByDimension,
  SeasonalComparison,
} from "@/lib/queries/reports";

interface RevenueShellProps {
  data: { revenue: RevenueSummary; comparison: SeasonalComparison };
  startDate: string;
  endDate: string;
}

type RevenueTab = "month" | "room" | "package" | "guide" | "source";

const TABS = [
  { id: "month", label: "By Month" },
  { id: "room", label: "By Room" },
  { id: "package", label: "By Package" },
  { id: "guide", label: "By Guide" },
  { id: "source", label: "By Source" },
];

function DimensionTable({
  rows,
  maxRevenue,
  entityLabel,
}: {
  rows: RevenueByDimension[];
  maxRevenue: number;
  entityLabel: string;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{entityLabel}</TableHead>
          <TableHead align="right">Bookings</TableHead>
          <TableHead align="right">Revenue</TableHead>
          <TableHead>Distribution</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.name}</TableCell>
            <TableCell align="right" mono>
              {row.bookings}
            </TableCell>
            <TableCell align="right" mono>
              {formatCurrency(row.revenue)}
            </TableCell>
            <TableCell>
              <div className="h-2 w-full rounded-[1px] bg-river-rock/10">
                <div
                  className="h-full rounded-[1px] bg-aged-gold"
                  style={{
                    width: `${maxRevenue > 0 ? (row.revenue / maxRevenue) * 100 : 0}%`,
                  }}
                />
              </div>
            </TableCell>
          </TableRow>
        ))}
        {rows.length === 0 && (
          <TableRow>
            <TableCell colSpan={4} className="text-center text-text-secondary">
              No data for this period.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

export function RevenueShell({ data, startDate, endDate }: RevenueShellProps) {
  const { revenue, comparison } = data;
  const [activeTab, setActiveTab] = useState<RevenueTab>("month");

  const maxMonthRevenue = useMemo(
    () => Math.max(...revenue.byMonth.map((m) => m.revenue), 1),
    [revenue.byMonth],
  );

  const csvColumns = useMemo(() => {
    switch (activeTab) {
      case "month":
        return {
          columns: [
            {
              header: "Month",
              accessor: (r: RevenueByMonth) => r.label,
            },
            {
              header: "Revenue",
              accessor: (r: RevenueByMonth) => r.revenue,
            },
            {
              header: "Collected",
              accessor: (r: RevenueByMonth) => r.collected,
            },
          ],
          data: revenue.byMonth,
          filename: "revenue-by-month",
        };
      default: {
        const map: Record<string, RevenueByDimension[]> = {
          room: revenue.byRoom,
          package: revenue.byPackage,
          guide: revenue.byGuide,
          source: revenue.bySource,
        };
        return {
          columns: [
            {
              header: "Name",
              accessor: (r: RevenueByDimension) => r.name,
            },
            {
              header: "Bookings",
              accessor: (r: RevenueByDimension) => r.bookings,
            },
            {
              header: "Revenue",
              accessor: (r: RevenueByDimension) => r.revenue,
            },
          ],
          data: map[activeTab] ?? [],
          filename: `revenue-by-${activeTab}`,
        };
      }
    }
  }, [activeTab, revenue]);

  return (
    <div className="space-y-6">
      <PageHeader title="Revenue Report" subtitle="Detailed revenue analysis" />

      <ReportSubNav />

      <ReportDateFilter
        startDate={startDate}
        endDate={endDate}
        basePath="/reports/revenue"
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(revenue.total)}
          icon={DollarSign}
          change={
            comparison.revenueChange !== 0
              ? `${comparison.revenueChange > 0 ? "+" : ""}${comparison.revenueChange}% YoY`
              : undefined
          }
          changeType={
            comparison.revenueChange > 0
              ? "positive"
              : comparison.revenueChange < 0
                ? "negative"
                : "neutral"
          }
        />
        <StatCard
          label="Collected"
          value={formatCurrency(revenue.collected)}
          icon={CreditCard}
        />
        <StatCard
          label="Outstanding"
          value={formatCurrency(revenue.outstanding)}
          icon={AlertCircle}
          changeType={revenue.outstanding > 0 ? "negative" : "neutral"}
          change={
            revenue.outstanding > 0 ? "Balance due" : "All collected"
          }
        />
        <StatCard
          label="Avg per Booking"
          value={formatCurrency(revenue.avgPerBooking)}
          icon={BarChart3}
        />
      </div>

      {/* Tabs + table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Revenue Breakdown</CardTitle>
            <CsvExportButton
              data={csvColumns.data as any[]}
              columns={csvColumns.columns as any[]}
              filename={csvColumns.filename}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Tabs
            tabs={TABS}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as RevenueTab)}
          />

          <div className="mt-4">
            {activeTab === "month" ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead align="right">Revenue</TableHead>
                    <TableHead align="right">Collected</TableHead>
                    <TableHead>Distribution</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenue.byMonth.map((m) => (
                    <TableRow key={m.month}>
                      <TableCell>{m.label}</TableCell>
                      <TableCell align="right" mono>
                        {formatCurrency(m.revenue)}
                      </TableCell>
                      <TableCell align="right" mono>
                        {formatCurrency(m.collected)}
                      </TableCell>
                      <TableCell>
                        <div className="h-2 w-full rounded-[1px] bg-river-rock/10">
                          <div
                            className="h-full rounded-[1px] bg-aged-gold"
                            style={{
                              width: `${(m.revenue / maxMonthRevenue) * 100}%`,
                            }}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {revenue.byMonth.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center text-text-secondary"
                      >
                        No data for this period.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            ) : (
              <DimensionTable
                rows={
                  activeTab === "room"
                    ? revenue.byRoom
                    : activeTab === "package"
                      ? revenue.byPackage
                      : activeTab === "guide"
                        ? revenue.byGuide
                        : revenue.bySource
                }
                maxRevenue={Math.max(
                  ...(activeTab === "room"
                    ? revenue.byRoom
                    : activeTab === "package"
                      ? revenue.byPackage
                      : activeTab === "guide"
                        ? revenue.byGuide
                        : revenue.bySource
                  ).map((r) => r.revenue),
                  1,
                )}
                entityLabel={
                  activeTab === "room"
                    ? "Room"
                    : activeTab === "package"
                      ? "Package"
                      : activeTab === "guide"
                        ? "Guide"
                        : "Source"
                }
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Seasonal comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Year-over-Year</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="small-caps text-[10px] text-text-secondary">
                This Period
              </p>
              <p className="font-mono-upstream mt-1 text-2xl font-semibold">
                {formatCurrency(comparison.currentYear.revenue)}
              </p>
            </div>
            <div>
              <p className="small-caps text-[10px] text-text-secondary">
                Last Year
              </p>
              <p className="font-mono-upstream mt-1 text-2xl font-semibold text-text-secondary">
                {formatCurrency(comparison.previousYear.revenue)}
              </p>
            </div>
          </div>
          <div className="mt-3">
            <Badge
              variant={
                comparison.revenueChange > 0
                  ? "success"
                  : comparison.revenueChange < 0
                    ? "danger"
                    : "default"
              }
            >
              {comparison.revenueChange > 0 ? "+" : ""}
              {comparison.revenueChange}% change
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
