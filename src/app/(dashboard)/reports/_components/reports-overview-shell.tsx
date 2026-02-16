"use client";

import Link from "next/link";
import {
  DollarSign,
  BedDouble,
  TrendingUp,
  Users,
  ArrowRight,
  UserCheck,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ReportSubNav } from "@/components/reports/report-sub-nav";
import { ReportDateFilter } from "@/components/reports/report-date-filter";
import { cn } from "@/lib/utils/cn";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import type { ReportOverview } from "@/lib/queries/reports";

interface ReportsOverviewShellProps {
  data: ReportOverview;
  startDate: string;
  endDate: string;
}

export function ReportsOverviewShell({
  data,
  startDate,
  endDate,
}: ReportsOverviewShellProps) {
  const { occupancy, revenue, pipeline, guideUtilization, guestMetrics, comparison } =
    data;

  const maxMonthRevenue = Math.max(
    ...revenue.byMonth.map((m) => m.revenue),
    1,
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Analytics & business intelligence" />

      <ReportSubNav />

      <ReportDateFilter
        startDate={startDate}
        endDate={endDate}
        basePath="/reports"
      />

      {/* KPI stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(revenue.total)}
          icon={DollarSign}
          change={
            comparison.revenueChange !== 0
              ? `${comparison.revenueChange > 0 ? "+" : ""}${comparison.revenueChange}% vs last year`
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
          label="Avg Occupancy"
          value={formatPercent(occupancy.avgRate)}
          icon={BedDouble}
          change={
            comparison.occupancyChange !== 0
              ? `${comparison.occupancyChange > 0 ? "+" : ""}${comparison.occupancyChange}% vs last year`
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
          label="Booking Conversion"
          value={formatPercent(pipeline.conversionRate)}
          icon={TrendingUp}
        />
        <StatCard
          label="Guide Utilization"
          value={formatPercent(guideUtilization)}
          icon={UserCheck}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Revenue by month */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue by Month</CardTitle>
          </CardHeader>
          <CardContent>
            {revenue.byMonth.length === 0 ? (
              <p className="text-sm text-text-secondary">
                No revenue data for this period.
              </p>
            ) : (
              <div className="space-y-2">
                {revenue.byMonth.map((m) => (
                  <div key={m.month} className="flex items-center gap-3">
                    <span className="font-mono-upstream w-20 text-xs text-text-secondary">
                      {m.label}
                    </span>
                    <div className="h-2.5 flex-1 rounded-[1px] bg-river-rock/10">
                      <div
                        className="h-full rounded-[1px] bg-aged-gold"
                        style={{
                          width: `${(m.revenue / maxMonthRevenue) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="font-mono-upstream w-20 text-right text-xs">
                      {formatCurrency(m.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Guest metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Guest Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="small-caps mb-1 text-[10px] text-text-secondary">
                New vs Returning
              </p>
              <div className="flex h-3 overflow-hidden rounded-[1px]">
                {guestMetrics.totalGuests > 0 ? (
                  <>
                    <div
                      className="bg-aged-gold"
                      style={{ width: `${guestMetrics.returnRate}%` }}
                    />
                    <div
                      className="bg-river-rock/20"
                      style={{
                        width: `${100 - guestMetrics.returnRate}%`,
                      }}
                    />
                  </>
                ) : (
                  <div className="w-full bg-river-rock/10" />
                )}
              </div>
              <div className="mt-1 flex justify-between text-xs text-text-secondary">
                <span>
                  {guestMetrics.returningGuests} returning (
                  {guestMetrics.returnRate}%)
                </span>
                <span>{guestMetrics.newGuests} new</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="small-caps text-[10px] text-text-secondary">
                  Avg Party Size
                </p>
                <p className="font-mono-upstream mt-0.5 text-lg font-semibold">
                  {guestMetrics.avgPartySize}
                </p>
              </div>
              <div>
                <p className="small-caps text-[10px] text-text-secondary">
                  Avg Booking Value
                </p>
                <p className="font-mono-upstream mt-0.5 text-lg font-semibold">
                  {formatCurrency(guestMetrics.avgBookingValue)}
                </p>
              </div>
            </div>

            <div>
              <p className="small-caps mb-1 text-[10px] text-text-secondary">
                Total Guests
              </p>
              <p className="font-mono-upstream text-lg font-semibold">
                {guestMetrics.totalGuests}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Booking pipeline */}
      <Card>
        <CardHeader>
          <CardTitle>Booking Pipeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              {
                label: "Inquiries",
                count: pipeline.inquiry,
                pct: 100,
                color: "bg-river-rock/40",
              },
              {
                label: "Confirmed",
                count:
                  pipeline.confirmed +
                  pipeline.checkedIn +
                  pipeline.checkedOut +
                  pipeline.completed,
                pct: pipeline.conversionRate,
                color: "bg-aged-gold",
              },
              {
                label: "Completed",
                count: pipeline.checkedOut + pipeline.completed,
                pct: pipeline.completionRate,
                color: "bg-success",
              },
              {
                label: "Cancelled",
                count: pipeline.cancelled,
                pct: pipeline.cancellationRate,
                color: "bg-danger/60",
              },
            ].map((stage) => (
              <div key={stage.label} className="flex items-center gap-3">
                <span className="small-caps w-20 text-xs text-text-secondary">
                  {stage.label}
                </span>
                <div className="h-5 flex-1 rounded-[1px] bg-river-rock/10">
                  <div
                    className={cn(
                      "flex h-full items-center rounded-[1px] px-2",
                      stage.color,
                    )}
                    style={{
                      width: `${Math.max(stage.pct, stage.count > 0 ? 5 : 0)}%`,
                    }}
                  >
                    {stage.count > 0 && (
                      <span className="font-mono-upstream text-[10px] text-white">
                        {stage.count}
                      </span>
                    )}
                  </div>
                </div>
                <span className="font-mono-upstream w-10 text-right text-xs text-text-secondary">
                  {stage.pct}%
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-4 text-xs text-text-secondary">
            <span>
              Total created:{" "}
              <span className="font-mono-upstream font-semibold text-text-primary">
                {pipeline.totalCreated}
              </span>
            </span>
            <span>
              Conversion:{" "}
              <span className="font-mono-upstream font-semibold text-text-primary">
                {pipeline.conversionRate}%
              </span>
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Quick links to sub-pages */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Revenue Details",
            href: `/reports/revenue?start=${startDate}&end=${endDate}`,
            stat: formatCurrency(revenue.collected),
            label: "collected",
          },
          {
            title: "Occupancy Analysis",
            href: `/reports/occupancy?start=${startDate}&end=${endDate}`,
            stat: formatPercent(occupancy.avgRate),
            label: "average",
          },
          {
            title: "Guide Reports",
            href: `/reports/guides?start=${startDate}&end=${endDate}`,
            stat: formatPercent(guideUtilization),
            label: "utilization",
          },
          {
            title: "Agency Reports",
            href: `/reports/agency?start=${startDate}&end=${endDate}`,
            stat: "Build",
            label: "custom reports",
          },
        ].map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="group cursor-pointer transition-colors hover:border-aged-gold/40">
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="small-caps text-xs font-medium text-text-secondary">
                    {link.title}
                  </p>
                  <p className="font-mono-upstream mt-1 text-lg font-semibold">
                    {link.stat}
                  </p>
                  <p className="text-xs text-text-secondary">{link.label}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-river-rock transition-colors group-hover:text-aged-gold" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Seasonal comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Year-over-Year Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              {
                label: "Revenue",
                current: formatCurrency(comparison.currentYear.revenue),
                previous: formatCurrency(comparison.previousYear.revenue),
                change: comparison.revenueChange,
              },
              {
                label: "Bookings",
                current: String(comparison.currentYear.bookings),
                previous: String(comparison.previousYear.bookings),
                change: comparison.bookingsChange,
              },
              {
                label: "Occupancy",
                current: formatPercent(comparison.currentYear.avgOccupancy),
                previous: formatPercent(comparison.previousYear.avgOccupancy),
                change: comparison.occupancyChange,
              },
              {
                label: "Guests",
                current: String(comparison.currentYear.guestCount),
                previous: String(comparison.previousYear.guestCount),
                change: comparison.guestChange,
              },
            ].map((item) => (
              <div key={item.label}>
                <p className="small-caps text-[10px] text-text-secondary">
                  {item.label}
                </p>
                <p className="font-mono-upstream mt-1 text-xl font-semibold">
                  {item.current}
                </p>
                <div className="mt-1 flex items-center gap-1.5">
                  <Badge
                    variant={
                      item.change > 0
                        ? "success"
                        : item.change < 0
                          ? "danger"
                          : "default"
                    }
                  >
                    {item.change > 0 ? "+" : ""}
                    {item.change}%
                  </Badge>
                  <span className="font-mono-upstream text-xs text-text-secondary">
                    vs {item.previous}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
