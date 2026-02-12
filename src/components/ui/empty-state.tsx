import { cn } from "@/lib/utils/cn";
import { type LucideIcon } from "lucide-react";
import { Button } from "./button";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 text-center",
        className,
      )}
    >
      {Icon && (
        <div className="mb-6 rounded-full bg-aged-gold/10 p-6">
          <Icon className="h-10 w-10 text-aged-gold" strokeWidth={1} />
        </div>
      )}
      <h3 className="font-display text-xl font-semibold text-text-primary">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-text-secondary">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-6">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
