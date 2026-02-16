"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  generateCsvString,
  downloadCsv,
  type CsvColumn,
} from "@/lib/utils/csv";

interface CsvExportButtonProps<T> {
  data: T[];
  columns: CsvColumn<T>[];
  filename: string;
  label?: string;
}

export function CsvExportButton<T>({
  data,
  columns,
  filename,
  label = "Export CSV",
}: CsvExportButtonProps<T>) {
  function handleExport() {
    const csv = generateCsvString(columns, data);
    downloadCsv(filename, csv);
  }

  return (
    <Button variant="outline" size="sm" onClick={handleExport}>
      <Download className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
      {label}
    </Button>
  );
}
