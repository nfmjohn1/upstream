"use client";

import { useState, useCallback, useMemo } from "react";
import { FileText, Download, MapPin } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
import { formatPercent } from "@/lib/utils/format";
import type {
  WaterUsageEntry,
  GuestMetricsSummary,
  GuideUtilizationEntry,
} from "@/lib/queries/reports";

interface AgencyShellProps {
  data: {
    waterUsage: WaterUsageEntry[];
    guestMetrics: GuestMetricsSummary;
    guideEntries: GuideUtilizationEntry[];
    revenueSummary: { total: number; collected: number };
  };
  startDate: string;
  endDate: string;
  lodgeName: string;
  lodgeLocation: string;
}

interface AgencySections {
  waterUsage: boolean;
  boatUsage: boolean;
  species: boolean;
  guestCounts: boolean;
  guideActivity: boolean;
  revenueSummary: boolean;
}

const SECTION_LABELS: { key: keyof AgencySections; label: string }[] = [
  { key: "waterUsage", label: "Water Usage / Angler Days" },
  { key: "boatUsage", label: "Boat Usage by Water" },
  { key: "species", label: "Species Breakdown" },
  { key: "guestCounts", label: "Guest Counts" },
  { key: "guideActivity", label: "Guide Activity Summary" },
  { key: "revenueSummary", label: "Revenue Summary" },
];

export function AgencyShell({
  data,
  startDate,
  endDate,
  lodgeName,
  lodgeLocation,
}: AgencyShellProps) {
  const [reportTitle, setReportTitle] = useState("Usage Report");
  const [agencyName, setAgencyName] = useState("");
  const [permitNumber, setPermitNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [generating, setGenerating] = useState(false);

  const [sections, setSections] = useState<AgencySections>({
    waterUsage: true,
    boatUsage: true,
    species: true,
    guestCounts: false,
    guideActivity: false,
    revenueSummary: false,
  });

  function toggleSection(key: keyof AgencySections) {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const totalAnglerDays = useMemo(
    () => data.waterUsage.reduce((s, w) => s + w.anglerDays, 0),
    [data.waterUsage],
  );

  const totalBoatDays = useMemo(
    () => data.waterUsage.reduce((s, w) => s + w.boatDays, 0),
    [data.waterUsage],
  );

  const enabledCount = Object.values(sections).filter(Boolean).length;

  const handleGeneratePdf = useCallback(async () => {
    setGenerating(true);
    try {
      const [{ pdf }, { AgencyReportPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/reports/agency-report-pdf"),
      ]);

      const blob = await pdf(
        <AgencyReportPDF
          lodgeName={lodgeName}
          lodgeLocation={lodgeLocation}
          reportTitle={reportTitle}
          agencyName={agencyName}
          permitNumber={permitNumber}
          startDate={startDate}
          endDate={endDate}
          waterUsage={data.waterUsage}
          guestMetrics={sections.guestCounts ? data.guestMetrics : null}
          guideEntries={sections.guideActivity ? data.guideEntries : null}
          revenueSummary={
            sections.revenueSummary ? data.revenueSummary : null
          }
          notes={notes}
          sections={sections}
        />,
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${lodgeName.replace(/\s+/g, "-")}-Agency-Report.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setGenerating(false);
    }
  }, [
    lodgeName,
    lodgeLocation,
    reportTitle,
    agencyName,
    permitNumber,
    startDate,
    endDate,
    data,
    notes,
    sections,
  ]);

  const waterCsvColumns = useMemo(
    () => [
      { header: "Water Body", accessor: (r: WaterUsageEntry) => r.water_name },
      {
        header: "Angler-Days",
        accessor: (r: WaterUsageEntry) => r.anglerDays,
      },
      { header: "Boat-Days", accessor: (r: WaterUsageEntry) => r.boatDays },
      {
        header: "Max Anglers/Day",
        accessor: (r: WaterUsageEntry) => r.maxAnglers,
      },
      {
        header: "Max Boats/Day",
        accessor: (r: WaterUsageEntry) => r.maxBoats,
      },
      {
        header: "Utilization %",
        accessor: (r: WaterUsageEntry) => r.utilizationRate,
      },
      {
        header: "Species",
        accessor: (r: WaterUsageEntry) => r.species.join("; "),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agency Report Builder"
        subtitle="Generate regulatory compliance reports"
        actions={
          <div className="flex gap-2">
            <CsvExportButton
              data={data.waterUsage}
              columns={waterCsvColumns}
              filename="agency-water-usage"
              label="Export CSV"
            />
            <Button onClick={handleGeneratePdf} disabled={generating}>
              <FileText
                className="mr-1.5 h-3.5 w-3.5"
                strokeWidth={1.5}
              />
              {generating ? "Generating..." : "Generate PDF"}
            </Button>
          </div>
        }
      />

      <ReportSubNav />

      <ReportDateFilter
        startDate={startDate}
        endDate={endDate}
        basePath="/reports/agency"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Configuration form */}
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Report Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="small-caps mb-1 block text-[10px] text-text-secondary">
                  Report Title
                </label>
                <Input
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder="e.g., Annual Usage Report"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="small-caps mb-1 block text-[10px] text-text-secondary">
                    Agency Name
                  </label>
                  <Input
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    placeholder="e.g., Montana FWP"
                  />
                </div>
                <div>
                  <label className="small-caps mb-1 block text-[10px] text-text-secondary">
                    Permit / License #
                  </label>
                  <Input
                    value={permitNumber}
                    onChange={(e) => setPermitNumber(e.target.value)}
                    placeholder="e.g., OFG-2026-0142"
                  />
                </div>
              </div>

              <div>
                <label className="small-caps mb-2 block text-[10px] text-text-secondary">
                  Include Sections
                </label>
                <div className="space-y-2">
                  {SECTION_LABELS.map(({ key, label }) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2"
                    >
                      <Checkbox
                        checked={sections[key]}
                        onChange={() => toggleSection(key)}
                      />
                      <span className="text-sm">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="small-caps mb-1 block text-[10px] text-text-secondary">
                  Notes / Comments
                </label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Additional notes for the report..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Water usage data table */}
          <Card>
            <CardHeader>
              <CardTitle>Water Usage Data</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Water Body</TableHead>
                    <TableHead align="right">Angler-Days</TableHead>
                    <TableHead align="right">Boat-Days</TableHead>
                    <TableHead align="right">Limit</TableHead>
                    <TableHead align="right">Utilization</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.waterUsage.map((water) => (
                    <TableRow key={water.water_id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MapPin
                            className="h-3.5 w-3.5 text-river-rock"
                            strokeWidth={1.5}
                          />
                          <span className="font-medium">
                            {water.water_name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell align="right" mono>
                        {water.anglerDays}
                      </TableCell>
                      <TableCell align="right" mono>
                        {water.boatDays}
                      </TableCell>
                      <TableCell align="right" mono>
                        {water.maxAnglers > 0
                          ? `${water.maxAnglers}/day`
                          : "—"}
                      </TableCell>
                      <TableCell align="right" mono>
                        <span
                          className={cn(
                            water.utilizationRate > 90
                              ? "text-danger"
                              : water.utilizationRate > 70
                                ? "text-aged-gold"
                                : "text-text-primary",
                          )}
                        >
                          {formatPercent(water.utilizationRate)}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                  {data.waterUsage.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-text-secondary"
                      >
                        No water usage data for this period.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Preview panel */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Report Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[2px] bg-parchment p-4">
                <p className="font-display text-sm font-bold uppercase tracking-wider">
                  {lodgeName}
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  {reportTitle || "Agency Report"}
                </p>
                {agencyName && (
                  <p className="mt-2 text-xs">
                    <span className="text-text-secondary">Prepared for: </span>
                    {agencyName}
                  </p>
                )}
                {permitNumber && (
                  <p className="text-xs">
                    <span className="text-text-secondary">Permit #: </span>
                    {permitNumber}
                  </p>
                )}
              </div>

              <div>
                <p className="small-caps mb-2 text-[10px] text-text-secondary">
                  Sections included ({enabledCount})
                </p>
                <div className="flex flex-wrap gap-1">
                  {SECTION_LABELS.filter(({ key }) => sections[key]).map(
                    ({ key, label }) => (
                      <Badge key={key} variant="gold">
                        {label}
                      </Badge>
                    ),
                  )}
                  {enabledCount === 0 && (
                    <span className="text-xs text-text-secondary">
                      No sections selected
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2 border-t border-river-rock/10 pt-3">
                <p className="small-caps text-[10px] text-text-secondary">
                  Summary
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-text-secondary">
                      Total Angler-Days
                    </p>
                    <p className="font-mono-upstream text-lg font-semibold">
                      {totalAnglerDays}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">
                      Total Boat-Days
                    </p>
                    <p className="font-mono-upstream text-lg font-semibold">
                      {totalBoatDays}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">
                      Waters Tracked
                    </p>
                    <p className="font-mono-upstream text-lg font-semibold">
                      {data.waterUsage.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">Total Guests</p>
                    <p className="font-mono-upstream text-lg font-semibold">
                      {data.guestMetrics.totalGuests}
                    </p>
                  </div>
                </div>
              </div>

              {/* Over-limit warnings */}
              {data.waterUsage.some((w) => w.utilizationRate > 100) && (
                <div className="rounded-[2px] border border-danger/30 bg-danger/5 p-3">
                  <p className="text-xs font-medium text-danger">
                    Permit Limit Exceeded
                  </p>
                  {data.waterUsage
                    .filter((w) => w.utilizationRate > 100)
                    .map((w) => (
                      <p
                        key={w.water_id}
                        className="mt-1 text-xs text-danger/80"
                      >
                        {w.water_name}: {w.utilizationRate}% utilization
                      </p>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Button
            className="w-full"
            onClick={handleGeneratePdf}
            disabled={generating}
          >
            <Download className="mr-1.5 h-4 w-4" strokeWidth={1.5} />
            {generating ? "Generating PDF..." : "Generate PDF Report"}
          </Button>
        </div>
      </div>
    </div>
  );
}
