"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ChevronRight, Printer } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { cn } from "@/lib/utils/cn";
import type { GuidePayrollEntry } from "@/lib/queries/guides";

interface PayrollShellProps {
  entries: GuidePayrollEntry[];
  startDate: string;
  endDate: string;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatRangeLabel(start: string, end: string): string {
  const s = new Date(start + "T12:00:00");
  const e = new Date(end + "T12:00:00");
  return `${s.toLocaleDateString("en-US", { month: "long", day: "numeric" })} – ${e.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function PayrollShell({
  entries,
  startDate,
  endDate,
}: PayrollShellProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [start, setStart] = useState(startDate);
  const [end, setEnd] = useState(endDate);

  function toggleExpand(guideId: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(guideId)) {
        next.delete(guideId);
      } else {
        next.add(guideId);
      }
      return next;
    });
  }

  function applyRange() {
    if (start && end) {
      router.push(`/guides/payroll?start=${start}&end=${end}`);
    }
  }

  const totalPayroll = entries.reduce((sum, e) => sum + e.total_pay, 0);
  const totalDays = entries.reduce((sum, e) => sum + e.total_days, 0);
  const guidesWithWork = entries.filter((e) => e.total_days > 0).length;
  const avgPerGuide =
    guidesWithWork > 0 ? Math.round(totalPayroll / guidesWithWork) : 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/guides/schedule">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" strokeWidth={1.5} />
            Schedule
          </Button>
        </Link>
      </div>

      <PageHeader
        title="Guide Payroll"
        subtitle={formatRangeLabel(startDate, endDate)}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Print
          </Button>
        }
      />

      {/* Date Range Picker */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-end gap-4">
            <Input
              label="Start"
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
            <Input
              label="End"
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
            <Button onClick={applyRange}>Apply</Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Payroll"
          value={formatCurrency(totalPayroll)}
        />
        <StatCard label="Guide-Days" value={String(totalDays)} />
        <StatCard
          label="Guides with Work"
          value={`${guidesWithWork} / ${entries.length}`}
        />
        <StatCard
          label="Avg per Guide"
          value={formatCurrency(avgPerGuide)}
        />
      </div>

      {/* Payroll Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payroll Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <p className="py-4 text-center text-sm text-text-secondary">
              No guides found
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8">{""}</TableHead>
                  <TableHead>Guide</TableHead>
                  <TableHead>Days Worked</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead className="text-right">
                    Total Pay
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => {
                  const isExpanded = expanded.has(entry.guide_id);
                  return (
                    <tr key={entry.guide_id} className="contents">
                      {/* Summary Row */}
                      <TableRow
                        className={cn(
                          "cursor-pointer",
                          entry.total_days > 0 && "hover:bg-river-rock/5",
                        )}
                        onClick={() =>
                          entry.total_days > 0 &&
                          toggleExpand(entry.guide_id)
                        }
                      >
                        <TableCell>
                          {entry.total_days > 0 &&
                            (isExpanded ? (
                              <ChevronDown className="h-4 w-4 text-text-secondary" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-text-secondary" />
                            ))}
                        </TableCell>
                        <TableCell>
                          <span className="font-medium text-text-primary">
                            {entry.guide_name}
                          </span>
                        </TableCell>
                        <TableCell mono>
                          {entry.total_days}
                        </TableCell>
                        <TableCell>
                          {entry.pay_rate !== null && entry.pay_type ? (
                            <Badge variant="default">
                              {entry.pay_type === "flat"
                                ? `$${entry.pay_rate}/day`
                                : `${entry.pay_rate}%`}
                            </Badge>
                          ) : (
                            <span className="text-xs text-text-secondary">
                              Not set
                            </span>
                          )}
                        </TableCell>
                        <TableCell mono className="text-right">
                          <span className="font-semibold">
                            {formatCurrency(entry.total_pay)}
                          </span>
                        </TableCell>
                      </TableRow>

                      {/* Expanded Detail Rows */}
                      {isExpanded &&
                        entry.assignments.map((a, idx) => (
                          <TableRow
                            key={`${entry.guide_id}_${idx}`}
                            className="bg-parchment/50"
                          >
                            <TableCell>{""}</TableCell>
                            <TableCell>
                              <div className="pl-4">
                                <Link
                                  href={`/bookings/${a.booking_id}`}
                                  className="text-sm text-text-primary hover:text-aged-gold"
                                >
                                  {a.guest_name}
                                </Link>
                                {a.water_name && (
                                  <p className="text-xs text-text-secondary">
                                    {a.water_name}
                                    {a.trip_type_name
                                      ? ` · ${a.trip_type_name}`
                                      : ""}
                                  </p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell mono>
                              {formatDate(a.date)}
                            </TableCell>
                            <TableCell mono>
                              {entry.pay_type === "percentage" &&
                                formatCurrency(a.booking_total)}
                            </TableCell>
                            <TableCell mono className="text-right">
                              {formatCurrency(a.calculated_pay)}
                            </TableCell>
                          </TableRow>
                        ))}
                    </tr>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
