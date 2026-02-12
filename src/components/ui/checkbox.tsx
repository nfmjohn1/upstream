"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
import { Check } from "lucide-react";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  description?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "group inline-flex cursor-pointer gap-3",
          props.disabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        <div className="relative flex-shrink-0">
          <input
            ref={ref}
            type="checkbox"
            id={inputId}
            className="peer sr-only"
            {...props}
          />
          <div
            className={cn(
              "flex h-[18px] w-[18px] items-center justify-center rounded-[2px] border transition-all duration-200",
              "border-river-rock/60 bg-parchment",
              "peer-hover:border-aged-gold",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-aged-gold/30",
              "peer-checked:border-aged-gold peer-checked:bg-aged-gold",
              "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
            )}
          >
            <Check
              className="h-3 w-3 text-midnight opacity-0 transition-opacity duration-150 peer-checked:opacity-100"
              strokeWidth={2.5}
            />
          </div>
          {/* Overlay the check visibility on the peer-checked state via CSS */}
          <Check
            className={cn(
              "pointer-events-none absolute left-[3px] top-[3px] h-3 w-3 text-midnight opacity-0 transition-opacity duration-150",
            )}
            strokeWidth={2.5}
          />
        </div>
        {(label || description) && (
          <div className="space-y-0.5 pt-px">
            {label && (
              <span className="small-caps block text-sm font-medium text-text-primary">
                {label}
              </span>
            )}
            {description && (
              <span className="block text-xs text-text-secondary">
                {description}
              </span>
            )}
          </div>
        )}
      </label>
    );
  },
);
Checkbox.displayName = "Checkbox";

/* ---------------------------------------- */

interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  description?: string;
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ className, label, description, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "group inline-flex cursor-pointer gap-3",
          props.disabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        <div className="relative flex-shrink-0">
          <input
            ref={ref}
            type="radio"
            id={inputId}
            className="peer sr-only"
            {...props}
          />
          <div
            className={cn(
              "flex h-[18px] w-[18px] items-center justify-center rounded-full border transition-all duration-200",
              "border-river-rock/60 bg-parchment",
              "peer-hover:border-aged-gold",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-aged-gold/30",
              "peer-checked:border-aged-gold",
              "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
            )}
          >
            <div className="h-2 w-2 rounded-full bg-aged-gold opacity-0 transition-opacity duration-150 peer-checked:opacity-100" />
          </div>
          {/* Visible dot positioned absolutely for peer-checked */}
          <div
            className="pointer-events-none absolute left-[5px] top-[5px] h-2 w-2 rounded-full bg-aged-gold opacity-0 transition-opacity duration-150"
          />
        </div>
        {(label || description) && (
          <div className="space-y-0.5 pt-px">
            {label && (
              <span className="small-caps block text-sm font-medium text-text-primary">
                {label}
              </span>
            )}
            {description && (
              <span className="block text-xs text-text-secondary">
                {description}
              </span>
            )}
          </div>
        )}
      </label>
    );
  },
);
Radio.displayName = "Radio";

export { Checkbox, Radio, type CheckboxProps, type RadioProps };
