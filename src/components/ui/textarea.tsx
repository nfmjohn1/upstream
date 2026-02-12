"use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="small-caps block text-sm font-medium text-text-secondary"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "font-body w-full rounded-[2px] border bg-parchment px-3 py-2.5 text-sm text-text-primary",
            "border-river-rock/40 transition-colors duration-200",
            "placeholder:text-river-rock",
            "hover:border-river-rock",
            "focus:border-aged-gold focus:outline-none focus:ring-1 focus:ring-aged-gold/30",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "min-h-[100px] resize-y",
            error && "border-danger focus:border-danger focus:ring-danger/30",
            className,
          )}
          {...props}
        />
        {error && (
          <p className="text-xs text-danger">{error}</p>
        )}
      </div>
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
