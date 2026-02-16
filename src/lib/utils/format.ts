// Shared number and date formatting utilities for reports

/** Format a number as USD currency (no decimals) */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format a number as a percentage string */
export function formatPercent(value: number, decimals = 0): string {
  return `${value.toFixed(decimals)}%`;
}

/** Format large numbers compactly (e.g., 12400 → "12.4K") */
export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
}

/** Format a YYYY-MM-DD date string for display */
export function formatDateShort(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** Format a date range for display */
export function formatDateRange(start: string, end: string): string {
  const s = new Date(start + "T12:00:00");
  const e = new Date(end + "T12:00:00");
  return `${s.toLocaleDateString("en-US", { month: "long", day: "numeric" })} – ${e.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
}

/** Get default date range for a period */
export function getDefaultDateRange(
  period: "month" | "season" | "year",
): { start: string; end: string } {
  const today = new Date();
  const toStr = (d: Date) => d.toISOString().split("T")[0];

  switch (period) {
    case "month": {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { start: toStr(start), end: toStr(end) };
    }
    case "season": {
      // Fishing season: May 1 – October 31
      const year = today.getMonth() >= 4 ? today.getFullYear() : today.getFullYear() - 1;
      return { start: `${year}-05-01`, end: `${year}-10-31` };
    }
    case "year": {
      return {
        start: `${today.getFullYear()}-01-01`,
        end: `${today.getFullYear()}-12-31`,
      };
    }
  }
}
