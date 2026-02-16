// CSV generation and download utility

export interface CsvColumn<T> {
  header: string;
  accessor: (row: T) => string | number;
}

/** Generate a CSV string from columns and data rows */
export function generateCsvString<T>(
  columns: CsvColumn<T>[],
  rows: T[],
): string {
  const escape = (val: string | number): string => {
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = columns.map((c) => escape(c.header)).join(",");
  const body = rows
    .map((row) => columns.map((c) => escape(c.accessor(row))).join(","))
    .join("\n");

  return `${header}\n${body}`;
}

/** Trigger a CSV file download in the browser */
export function downloadCsv(filename: string, csvString: string): void {
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
