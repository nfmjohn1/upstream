"use client";

import { Document, Page, Text, View } from "@react-pdf/renderer";
import {
  reportStyles,
  ReportPDFHeader,
  ReportPDFFooter,
  ReportPDFSection,
  ReportPDFStatRow,
  ReportPDFTable,
} from "./pdf-layout";
import type {
  WaterUsageEntry,
  GuestMetricsSummary,
  GuideUtilizationEntry,
} from "@/lib/queries/reports";
import { formatDateRange } from "@/lib/utils/format";

export interface AgencyReportPDFProps {
  lodgeName: string;
  lodgeLocation: string;
  reportTitle: string;
  agencyName: string;
  permitNumber: string;
  startDate: string;
  endDate: string;
  waterUsage: WaterUsageEntry[];
  guestMetrics: GuestMetricsSummary | null;
  guideEntries: GuideUtilizationEntry[] | null;
  revenueSummary: { total: number; collected: number } | null;
  notes: string;
  sections: {
    waterUsage: boolean;
    boatUsage: boolean;
    species: boolean;
    guestCounts: boolean;
    guideActivity: boolean;
    revenueSummary: boolean;
  };
}

function formatCurrencyPdf(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function AgencyReportPDF(props: AgencyReportPDFProps) {
  const {
    lodgeName,
    lodgeLocation,
    reportTitle,
    agencyName,
    permitNumber,
    startDate,
    endDate,
    waterUsage,
    guestMetrics,
    guideEntries,
    revenueSummary,
    notes,
    sections,
  } = props;

  const dateRange = formatDateRange(startDate, endDate);

  return (
    <Document>
      <Page size="LETTER" style={reportStyles.page}>
        <ReportPDFHeader
          lodgeName={lodgeName}
          reportTitle={reportTitle || "Agency Report"}
          dateRange={dateRange}
        />

        {/* Agency info */}
        <ReportPDFStatRow label="Prepared For" value={agencyName} />
        {permitNumber && (
          <ReportPDFStatRow label="Permit / License #" value={permitNumber} />
        )}
        {lodgeLocation && (
          <ReportPDFStatRow label="Location" value={lodgeLocation} />
        )}

        {/* Water Usage Summary */}
        {sections.waterUsage && waterUsage.length > 0 && (
          <View>
            <ReportPDFSection title="Water Usage Summary" />
            <ReportPDFTable
              headers={[
                "Water Body",
                "Angler-Days",
                "Permit Limit",
                "Utilization",
              ]}
              columnWidths={[180, 80, 80, 80]}
              rows={waterUsage.map((w) => [
                w.water_name,
                String(w.anglerDays),
                w.maxAnglers > 0
                  ? String(w.maxAnglers) + "/day"
                  : "N/A",
                `${w.utilizationRate}%`,
              ])}
            />
            <View style={{ marginTop: 8 }}>
              <Text style={reportStyles.mutedText}>
                Total angler-days:{" "}
                {waterUsage.reduce((s, w) => s + w.anglerDays, 0)}
              </Text>
            </View>
          </View>
        )}

        {/* Boat Usage */}
        {sections.boatUsage && waterUsage.length > 0 && (
          <View>
            <ReportPDFSection title="Boat Usage by Water" />
            <ReportPDFTable
              headers={["Water Body", "Boat-Days", "Max Boats/Day"]}
              columnWidths={[200, 100, 100]}
              rows={waterUsage
                .filter((w) => w.boatDays > 0 || w.maxBoats > 0)
                .map((w) => [
                  w.water_name,
                  String(w.boatDays),
                  w.maxBoats > 0 ? String(w.maxBoats) : "N/A",
                ])}
            />
          </View>
        )}

        {/* Species */}
        {sections.species && (
          <View>
            <ReportPDFSection title="Species by Water" />
            {waterUsage
              .filter((w) => w.species.length > 0)
              .map((w) => (
                <View key={w.water_id} style={reportStyles.row}>
                  <Text style={reportStyles.label}>{w.water_name}</Text>
                  <Text style={reportStyles.value}>
                    {w.species.join(", ")}
                  </Text>
                </View>
              ))}
          </View>
        )}

        {/* Guest Counts */}
        {sections.guestCounts && guestMetrics && (
          <View>
            <ReportPDFSection title="Guest Counts" />
            <ReportPDFStatRow
              label="Total Guests"
              value={String(guestMetrics.totalGuests)}
            />
            <ReportPDFStatRow
              label="New Guests"
              value={String(guestMetrics.newGuests)}
            />
            <ReportPDFStatRow
              label="Returning Guests"
              value={String(guestMetrics.returningGuests)}
            />
            <ReportPDFStatRow
              label="Avg Party Size"
              value={String(guestMetrics.avgPartySize)}
            />
          </View>
        )}

        {/* Guide Activity */}
        {sections.guideActivity && guideEntries && guideEntries.length > 0 && (
          <View>
            <ReportPDFSection title="Guide Activity" />
            <ReportPDFTable
              headers={["Guide", "Days Active", "Guests Served"]}
              columnWidths={[200, 100, 100]}
              rows={guideEntries.map((g) => [
                g.guide_name,
                String(g.days_booked),
                String(g.unique_guests),
              ])}
            />
          </View>
        )}

        {/* Revenue Summary */}
        {sections.revenueSummary && revenueSummary && (
          <View>
            <ReportPDFSection title="Revenue Summary" />
            <ReportPDFStatRow
              label="Total Revenue"
              value={formatCurrencyPdf(revenueSummary.total)}
            />
            <ReportPDFStatRow
              label="Collected"
              value={formatCurrencyPdf(revenueSummary.collected)}
            />
          </View>
        )}

        {/* Notes */}
        {notes && (
          <View>
            <ReportPDFSection title="Notes" />
            <Text style={reportStyles.text}>{notes}</Text>
          </View>
        )}

        <ReportPDFFooter lodgeName={lodgeName} />
      </Page>
    </Document>
  );
}
