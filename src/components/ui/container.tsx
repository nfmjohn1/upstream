import { type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/* ---- Container ---- */
type ContainerSize = "sm" | "md" | "lg" | "xl" | "full";

interface ContainerProps {
  size?: ContainerSize;
  children: ReactNode;
  className?: string;
}

const maxWidths: Record<ContainerSize, string> = {
  sm: "max-w-2xl",
  md: "max-w-4xl",
  lg: "max-w-6xl",
  xl: "max-w-7xl",
  full: "max-w-full",
};

function Container({ size = "xl", children, className }: ContainerProps) {
  return (
    <div className={cn("mx-auto w-full px-6", maxWidths[size], className)}>
      {children}
    </div>
  );
}

/* ---- Section ---- */
type SectionSpacing = "sm" | "md" | "lg";

interface SectionProps {
  title?: string;
  description?: string;
  spacing?: SectionSpacing;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}

const spacingStyles: Record<SectionSpacing, string> = {
  sm: "py-4",
  md: "py-6",
  lg: "py-10",
};

function Section({
  title,
  description,
  spacing = "md",
  children,
  className,
  actions,
}: SectionProps) {
  return (
    <section
      className={cn(
        spacingStyles[spacing],
        "border-b border-river-rock/15 last:border-b-0",
        className,
      )}
    >
      {(title || description || actions) && (
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            {title && (
              <h3 className="font-display text-lg font-semibold text-text-primary">
                {title}
              </h3>
            )}
            {description && (
              <p className="mt-1 text-sm text-text-secondary">{description}</p>
            )}
          </div>
          {actions && <div className="flex-shrink-0">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export {
  Container,
  Section,
  type ContainerProps,
  type SectionProps,
};
