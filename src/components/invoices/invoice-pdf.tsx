"use client";

import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import {
  reportStyles,
  ReportPDFFooter,
  ReportPDFSection,
  ReportPDFStatRow,
  ReportPDFTable,
} from "../reports/pdf-layout";
import type { BookingDetail, BookingPayment } from "@/lib/queries/bookings";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface InvoicePDFProps {
  lodgeName: string;
  lodgeLocation: string;
  invoiceNumber: string;
  invoiceDate: string;
  booking: BookingDetail;
}

// ---------------------------------------------------------------------------
// Extra styles specific to invoice
// ---------------------------------------------------------------------------

const invoiceStyles = StyleSheet.create({
  invoiceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottom: "1px solid #c4a265",
    paddingBottom: 16,
    marginBottom: 24,
  },
  invoiceMeta: {
    alignItems: "flex-end",
  },
  invoiceLabel: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: "#8b8578",
  },
  invoiceValue: {
    fontSize: 10,
    color: "#1a1f16",
    marginTop: 2,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderTop: "1px solid #c4a265",
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: "#1a1f16",
  },
  totalValue: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#1a1f16",
  },
  balanceDue: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#c4a265",
  },
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fmt(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getNights(checkIn: string, checkOut: string): number {
  const cin = new Date(checkIn + "T12:00:00");
  const cout = new Date(checkOut + "T12:00:00");
  return Math.round((cout.getTime() - cin.getTime()) / (1000 * 60 * 60 * 24));
}

// ---------------------------------------------------------------------------
// Invoice PDF Document
// ---------------------------------------------------------------------------

export function InvoicePDF({
  lodgeName,
  lodgeLocation,
  invoiceNumber,
  invoiceDate,
  booking,
}: InvoicePDFProps) {
  const nights = getNights(booking.check_in, booking.check_out);
  const snapshot = booking.pricing_snapshot;

  // Build charge rows
  const chargeRows: string[][] = [];

  if (snapshot) {
    // Per-night breakdown from pricing snapshot
    for (const night of snapshot.nights) {
      const parts: string[] = [];
      if (night.seasonal_name && night.seasonal_multiplier !== 1) {
        parts.push(`${night.seasonal_name} ×${night.seasonal_multiplier}`);
      }
      if (night.dow_multiplier !== 1) {
        parts.push(`DOW ×${night.dow_multiplier}`);
      }
      chargeRows.push([
        formatDate(night.date),
        parts.length > 0 ? parts.join(", ") : "Standard rate",
        fmt(night.night_total),
      ]);
    }

    // Discounts as negative lines
    if (snapshot.early_bird_discount_amt > 0) {
      chargeRows.push([
        `Early-bird discount (${snapshot.early_bird_discount_pct}%)`,
        "",
        `−${fmt(snapshot.early_bird_discount_amt)}`,
      ]);
    }
    if (snapshot.returning_guest_discount_amt > 0) {
      chargeRows.push([
        `Returning guest discount (${snapshot.returning_guest_discount_pct}%)`,
        "",
        `−${fmt(snapshot.returning_guest_discount_amt)}`,
      ]);
    }
  } else {
    // No snapshot — single line for total
    chargeRows.push([
      booking.room?.name ?? booking.package?.name ?? "Accommodation",
      `${nights} night${nights !== 1 ? "s" : ""}`,
      fmt(booking.total_amount),
    ]);
  }

  // Retail charges from payments
  const retailPayments = booking.payments.filter(
    (p) => p.type === "retail" && p.status === "completed",
  );
  for (const rp of retailPayments) {
    chargeRows.push([
      "Retail / Incidentals",
      formatDate(rp.created_at.slice(0, 10)),
      fmt(rp.amount),
    ]);
  }

  // Guide assignments as informational line (no dollar amount)
  if (booking.guideAssignments.length > 0) {
    const guideDays = booking.guideAssignments.length;
    chargeRows.push([
      "Guide services",
      `${guideDays} guide-day${guideDays !== 1 ? "s" : ""} (included)`,
      "—",
    ]);
  }

  // Calculate totals
  const retailTotal = retailPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalCharges = booking.total_amount + retailTotal;

  // Build payment rows (completed deposits + balance payments)
  const completedPayments = booking.payments.filter(
    (p) =>
      (p.type === "deposit" || p.type === "balance") &&
      p.status === "completed",
  );
  const refundPayments = booking.payments.filter(
    (p) => p.type === "refund" && p.status === "completed",
  );

  const paymentRows: string[][] = completedPayments.map((p) => [
    formatDate(p.created_at.slice(0, 10)),
    p.type === "deposit" ? "Deposit" : "Payment",
    fmt(p.amount),
  ]);

  for (const rp of refundPayments) {
    paymentRows.push([
      formatDate(rp.created_at.slice(0, 10)),
      "Refund",
      `−${fmt(rp.amount)}`,
    ]);
  }

  const totalPayments =
    completedPayments.reduce((sum, p) => sum + p.amount, 0) -
    refundPayments.reduce((sum, p) => sum + p.amount, 0);

  const balanceDue = totalCharges - totalPayments;

  return (
    <Document>
      <Page size="LETTER" style={reportStyles.page}>
        {/* Header */}
        <View style={invoiceStyles.invoiceHeader}>
          <View>
            <Text style={reportStyles.lodgeName}>{lodgeName}</Text>
            <Text style={reportStyles.reportTitle}>{lodgeLocation}</Text>
          </View>
          <View style={invoiceStyles.invoiceMeta}>
            <Text style={invoiceStyles.invoiceLabel}>Invoice</Text>
            <Text style={invoiceStyles.invoiceValue}>{invoiceNumber}</Text>
            <Text style={[invoiceStyles.invoiceLabel, { marginTop: 8 }]}>
              Date
            </Text>
            <Text style={invoiceStyles.invoiceValue}>{invoiceDate}</Text>
          </View>
        </View>

        {/* Bill To */}
        <ReportPDFSection title="Bill To" />
        <ReportPDFStatRow label="Guest" value={booking.guest.name} />
        {booking.guest.email && (
          <ReportPDFStatRow label="Email" value={booking.guest.email} />
        )}
        {booking.guest.phone && (
          <ReportPDFStatRow label="Phone" value={booking.guest.phone} />
        )}

        {/* Stay Summary */}
        <ReportPDFSection title="Stay Summary" />
        {booking.room && (
          <ReportPDFStatRow label="Room" value={booking.room.name} />
        )}
        {booking.package && (
          <ReportPDFStatRow label="Package" value={booking.package.name} />
        )}
        <ReportPDFStatRow
          label="Dates"
          value={`${formatDate(booking.check_in)} — ${formatDate(booking.check_out)}`}
        />
        <ReportPDFStatRow label="Nights" value={String(nights)} />
        <ReportPDFStatRow label="Party Size" value={String(booking.party_size)} />

        {/* Charges */}
        <ReportPDFSection title="Charges" />
        <ReportPDFTable
          headers={["Description", "Details", "Amount"]}
          rows={chargeRows}
          columnWidths={[200, 180, 100]}
        />

        {/* Payments Received */}
        {paymentRows.length > 0 && (
          <>
            <ReportPDFSection title="Payments Received" />
            <ReportPDFTable
              headers={["Date", "Type", "Amount"]}
              rows={paymentRows}
              columnWidths={[200, 180, 100]}
            />
          </>
        )}

        {/* Totals */}
        <View style={{ marginTop: 20 }}>
          <View style={reportStyles.row}>
            <Text style={reportStyles.label}>Total Charges</Text>
            <Text style={reportStyles.value}>{fmt(totalCharges)}</Text>
          </View>
          <View style={reportStyles.row}>
            <Text style={reportStyles.label}>Total Payments</Text>
            <Text style={reportStyles.value}>{fmt(totalPayments)}</Text>
          </View>
          <View style={invoiceStyles.totalRow}>
            <Text style={invoiceStyles.totalLabel}>Balance Due</Text>
            <Text
              style={
                balanceDue > 0
                  ? invoiceStyles.balanceDue
                  : invoiceStyles.totalValue
              }
            >
              {balanceDue > 0 ? fmt(balanceDue) : "Paid in Full"}
            </Text>
          </View>
        </View>

        {/* Footer */}
        <ReportPDFFooter lodgeName={lodgeName} />
      </Page>
    </Document>
  );
}
