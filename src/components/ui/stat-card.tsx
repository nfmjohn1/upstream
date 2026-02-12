import { cn } from "@/lib/utils/cn";
import { type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon?: LucideIcon;
  className?: string;
}

export function StatCard({
  label,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-[2px] border border-river-rock/20 bg-linen p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="small-caps text-xs font-medium text-text-secondary">
            {label}
          </p>
          <p className="font-mono-upstream mt-2 text-3xl font-semibold text-text-primary">
            {value}
          </p>
          {change && (
            <p
              className={cn(
                "font-mono-upstream mt-1 text-xs",
                changeType === "positive" && "text-success",
                changeType === "negative" && "text-danger",
                changeType === "neutral" && "text-text-secondary",
              )}
            >
              {change}
            </p>
          )}
        </div>
        {Icon && (
          <div className="rounded-[2px] bg-aged-gold/10 p-2">
            <Icon className="h-5 w-5 text-aged-gold" strokeWidth={1.5} />
          </div>
        )}
      </div>
    </div>
  );
}
