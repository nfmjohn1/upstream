"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ProgressChecklistProps {
  completion: {
    waiver: boolean;
    questionnaire: boolean;
    documents: boolean;
    payment: boolean;
  };
}

const items = [
  { key: "payment" as const, label: "Payment", section: "payments" },
  { key: "waiver" as const, label: "Waiver Signed", section: "waiver" },
  { key: "questionnaire" as const, label: "Pre-Trip Info", section: "questionnaire" },
  { key: "documents" as const, label: "Documents", section: "documents" },
];

export function ProgressChecklist({ completion }: ProgressChecklistProps) {
  const completedCount = items.filter((i) => completion[i.key]).length;

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="w-56 rounded-sm border border-river-rock/15 bg-white/80 p-5 backdrop-blur-sm">
      <p className="small-caps text-xs tracking-widest text-text-secondary">
        Pre-Trip Checklist
      </p>

      {/* Progress bar */}
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-river-rock/10">
        <div
          className="h-full rounded-full bg-success transition-all duration-500"
          style={{ width: `${(completedCount / items.length) * 100}%` }}
        />
      </div>
      <p className="mt-1.5 font-mono-upstream text-xs text-text-secondary">
        {completedCount}/{items.length} complete
      </p>

      {/* Items */}
      <div className="mt-4 space-y-2.5">
        {items.map((item) => {
          const done = completion[item.key];
          return (
            <button
              key={item.key}
              onClick={() => scrollTo(item.section)}
              className={cn(
                "flex w-full items-center gap-2.5 text-left transition-colors",
                done
                  ? "text-success"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              {done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              ) : (
                <Circle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              )}
              <span
                className={cn(
                  "font-body text-sm",
                  done && "line-through opacity-70",
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
