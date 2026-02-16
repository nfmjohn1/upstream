"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { PricingSnapshot } from "@/types/database";

interface PriceBreakdownPanelProps {
  snapshot: PricingSnapshot;
}

function formatDateShort(d: string): string {
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    weekday: "short",
  });
}

export function PriceBreakdownPanel({ snapshot }: PriceBreakdownPanelProps) {
  const [open, setOpen] = useState(false);

  const hasAdjustments =
    snapshot.nights.some(
      (n) => n.seasonal_multiplier !== 1 || n.dow_multiplier !== 1,
    ) ||
    snapshot.early_bird_discount_amt > 0 ||
    snapshot.returning_guest_discount_amt > 0;

  return (
    <div className="border-t border-river-rock/10 pt-4">
      <button
        type="button"
        className="small-caps flex items-center gap-1 text-xs text-text-secondary hover:text-aged-gold"
        onClick={() => setOpen(!open)}
      >
        <ChevronDown
          className={cn(
            "h-3 w-3 transition-transform",
            open && "rotate-180",
          )}
          strokeWidth={1.5}
        />
        Price Breakdown
        {hasAdjustments && (
          <span className="ml-1 text-aged-gold">(adjustments applied)</span>
        )}
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          {/* Per-night table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="small-caps text-text-secondary">
                  <th className="pb-1 text-left font-medium">Night</th>
                  <th className="pb-1 text-right font-medium">Base</th>
                  <th className="pb-1 text-right font-medium">Season</th>
                  <th className="pb-1 text-right font-medium">DOW</th>
                  <th className="pb-1 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.nights.map((n) => (
                  <tr
                    key={n.date}
                    className="border-t border-river-rock/5 font-mono-upstream"
                  >
                    <td className="py-1 text-text-secondary">
                      {formatDateShort(n.date)}
                    </td>
                    <td className="py-1 text-right">${n.base}</td>
                    <td
                      className={cn(
                        "py-1 text-right",
                        n.seasonal_multiplier !== 1 && "text-aged-gold",
                      )}
                    >
                      {n.seasonal_multiplier !== 1
                        ? `${n.seasonal_multiplier}x`
                        : "—"}
                    </td>
                    <td
                      className={cn(
                        "py-1 text-right",
                        n.dow_multiplier !== 1 && "text-aged-gold",
                      )}
                    >
                      {n.dow_multiplier !== 1
                        ? `${n.dow_multiplier}x`
                        : "—"}
                    </td>
                    <td className="py-1 text-right font-semibold">
                      ${n.night_total.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Subtotal + discounts */}
          <div className="space-y-1 border-t border-river-rock/10 pt-2">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">Subtotal</span>
              <span className="font-mono-upstream">
                ${snapshot.subtotal.toLocaleString()}
              </span>
            </div>
            {snapshot.early_bird_discount_amt > 0 && (
              <div className="flex justify-between text-xs text-success">
                <span>
                  Early Bird (-{snapshot.early_bird_discount_pct}%)
                </span>
                <span className="font-mono-upstream">
                  -${snapshot.early_bird_discount_amt.toLocaleString()}
                </span>
              </div>
            )}
            {snapshot.returning_guest_discount_amt > 0 && (
              <div className="flex justify-between text-xs text-success">
                <span>
                  Returning Guest (-{snapshot.returning_guest_discount_pct}%)
                </span>
                <span className="font-mono-upstream">
                  -${snapshot.returning_guest_discount_amt.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-river-rock/10 pt-1 text-sm font-semibold">
              <span>Calculated Total</span>
              <span className="font-mono-upstream">
                ${snapshot.total.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
