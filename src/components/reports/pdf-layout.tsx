"use client";

import {
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

// ---------------------------------------------------------------------------
// Shared styles matching Upstream aesthetic
// ---------------------------------------------------------------------------

export const reportStyles = StyleSheet.create({
  page: {
    padding: 48,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#1a1f16",
    backgroundColor: "#faf8f4",
  },
  header: {
    borderBottom: "1px solid #c4a265",
    paddingBottom: 16,
    marginBottom: 24,
  },
  lodgeName: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 3,
    textTransform: "uppercase",
    color: "#1a1f16",
  },
  reportTitle: {
    fontSize: 12,
    color: "#8b8578",
    marginTop: 6,
  },
  dateRange: {
    fontSize: 9,
    color: "#8b8578",
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1,
    textTransform: "uppercase",
    color: "#c4a265",
    marginBottom: 8,
    marginTop: 20,
  },
  text: {
    fontSize: 10,
    lineHeight: 1.6,
    color: "#1a1f16",
  },
  mutedText: {
    fontSize: 9,
    color: "#8b8578",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottom: "0.5px solid #ece6d9",
  },
  label: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: "#8b8578",
    width: 140,
  },
  value: {
    fontSize: 10,
    color: "#1a1f16",
    flex: 1,
    textAlign: "right",
  },
  tableHeader: {
    flexDirection: "row",
    borderBottom: "1px solid #c4a265",
    paddingBottom: 4,
    marginBottom: 4,
  },
  tableHeaderCell: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: "#8b8578",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 3,
    borderBottom: "0.5px solid #ece6d9",
  },
  tableCell: {
    fontSize: 9,
    color: "#1a1f16",
  },
  footer: {
    position: "absolute",
    bottom: 36,
    left: 48,
    right: 48,
    borderTop: "0.5px solid #ece6d9",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 8,
    color: "#8b8578",
  },
});

// ---------------------------------------------------------------------------
// Shared PDF building blocks
// ---------------------------------------------------------------------------

export function ReportPDFHeader({
  lodgeName,
  reportTitle,
  dateRange,
}: {
  lodgeName: string;
  reportTitle: string;
  dateRange: string;
}) {
  return (
    <View style={reportStyles.header}>
      <Text style={reportStyles.lodgeName}>{lodgeName}</Text>
      <Text style={reportStyles.reportTitle}>{reportTitle}</Text>
      <Text style={reportStyles.dateRange}>{dateRange}</Text>
    </View>
  );
}

export function ReportPDFFooter({ lodgeName }: { lodgeName: string }) {
  const today = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <View style={reportStyles.footer} fixed>
      <Text style={reportStyles.footerText}>
        {lodgeName} — Prepared on {today}
      </Text>
      <Text style={reportStyles.footerText}>Powered by Upstream</Text>
    </View>
  );
}

export function ReportPDFSection({ title }: { title: string }) {
  return <Text style={reportStyles.sectionTitle}>{title}</Text>;
}

export function ReportPDFStatRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={reportStyles.row}>
      <Text style={reportStyles.label}>{label}</Text>
      <Text style={reportStyles.value}>{value}</Text>
    </View>
  );
}

export function ReportPDFTable({
  headers,
  rows,
  columnWidths,
}: {
  headers: string[];
  rows: string[][];
  columnWidths: number[];
}) {
  return (
    <View>
      <View style={reportStyles.tableHeader}>
        {headers.map((h, i) => (
          <Text
            key={i}
            style={[
              reportStyles.tableHeaderCell,
              { width: columnWidths[i], textAlign: i > 0 ? "right" : "left" },
            ]}
          >
            {h}
          </Text>
        ))}
      </View>
      {rows.map((row, ri) => (
        <View key={ri} style={reportStyles.tableRow}>
          {row.map((cell, ci) => (
            <Text
              key={ci}
              style={[
                reportStyles.tableCell,
                {
                  width: columnWidths[ci],
                  textAlign: ci > 0 ? "right" : "left",
                },
              ]}
            >
              {cell}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}
