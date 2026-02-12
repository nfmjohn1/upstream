import { type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { AlertTriangle, Info, CheckCircle, XCircle } from "lucide-react";

type AlertVariant = "info" | "success" | "warning" | "danger";

interface AlertBannerProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
  onDismiss?: () => void;
}

const variantStyles: Record<AlertVariant, string> = {
  info: "border-info/30 bg-info/5",
  success: "border-success/30 bg-success/5",
  warning: "border-copper/30 bg-copper/5",
  danger: "border-danger/30 bg-danger/5",
};

const iconMap: Record<AlertVariant, ReactNode> = {
  info: <Info className="h-4 w-4 text-info" strokeWidth={1.5} />,
  success: <CheckCircle className="h-4 w-4 text-success" strokeWidth={1.5} />,
  warning: <AlertTriangle className="h-4 w-4 text-copper" strokeWidth={1.5} />,
  danger: <XCircle className="h-4 w-4 text-danger" strokeWidth={1.5} />,
};

function AlertBanner({
  variant = "info",
  title,
  children,
  className,
  onDismiss,
}: AlertBannerProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-[2px] border px-4 py-3",
        variantStyles[variant],
        className,
      )}
    >
      <span className="mt-0.5 flex-shrink-0">{iconMap[variant]}</span>
      <div className="flex-1">
        {title && (
          <p className="small-caps mb-1 text-sm font-semibold text-text-primary">
            {title}
          </p>
        )}
        <div className="text-sm text-text-secondary">{children}</div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="flex-shrink-0 text-text-secondary transition-colors hover:text-text-primary"
          aria-label="Dismiss"
        >
          <XCircle className="h-4 w-4" strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}

export { AlertBanner, type AlertBannerProps };
