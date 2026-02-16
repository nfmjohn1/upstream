import { cn } from "@/lib/utils/cn";

interface ProgressBarProps {
  label: string;
  value: number;
  color?: string;
  showValue?: boolean;
  className?: string;
}

export function ProgressBar({
  label,
  value,
  color = "bg-aged-gold",
  showValue = true,
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="w-24 truncate text-xs text-text-secondary">{label}</span>
      <div className="h-2 flex-1 rounded-[1px] bg-river-rock/10">
        <div
          className={cn("h-full rounded-[1px]", color)}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showValue && (
        <span className="font-mono-upstream w-10 text-right text-xs text-text-secondary">
          {Math.round(value)}%
        </span>
      )}
    </div>
  );
}
