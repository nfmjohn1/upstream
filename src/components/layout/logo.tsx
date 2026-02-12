import { cn } from "@/lib/utils/cn";

interface LogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeStyles = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-3xl",
};

export function Logo({ variant = "light", size = "md", className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Minimal hook icon integrated into design */}
      <svg
        viewBox="0 0 24 28"
        fill="none"
        className={cn(
          "flex-shrink-0",
          size === "sm" && "h-5 w-5",
          size === "md" && "h-6 w-6",
          size === "lg" && "h-8 w-8",
        )}
      >
        <path
          d="M12 2L12 16C12 20.4183 15.5817 24 20 24H22"
          stroke={variant === "light" ? "#c4a265" : "#1a1f16"}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M8 6L12 2L16 6"
          stroke={variant === "light" ? "#c4a265" : "#1a1f16"}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="22"
          cy="24"
          r="1.5"
          fill={variant === "light" ? "#c4a265" : "#1a1f16"}
        />
      </svg>
      <span
        className={cn(
          "display-caps font-bold tracking-[0.15em]",
          sizeStyles[size],
          variant === "light" ? "text-aged-gold" : "text-midnight",
        )}
      >
        Upstream
      </span>
    </div>
  );
}
