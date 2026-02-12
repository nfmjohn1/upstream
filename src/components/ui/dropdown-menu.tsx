"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";

/* ---- Context ---- */
interface DropdownContextValue {
  open: boolean;
  close: () => void;
}
const DropdownContext = createContext<DropdownContextValue>({
  open: false,
  close: () => {},
});

/* ---- Root ---- */
type DropdownAlign = "left" | "right";

interface DropdownMenuProps {
  trigger: ReactNode;
  align?: DropdownAlign;
  children: ReactNode;
  className?: string;
}

function DropdownMenu({
  trigger,
  align = "left",
  children,
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <DropdownContext.Provider value={{ open, close }}>
      <div ref={ref} className={cn("relative inline-block", className)}>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen((o) => !o);
            }
          }}
        >
          {trigger}
        </div>

        {open && (
          <div
            role="menu"
            className={cn(
              "absolute z-50 mt-1 min-w-[180px] rounded-[2px] border border-river-rock/30 bg-parchment py-1 shadow-sm",
              align === "right" ? "right-0" : "left-0",
            )}
          >
            {children}
          </div>
        )}
      </div>
    </DropdownContext.Provider>
  );
}

/* ---- Item ---- */
interface DropdownItemProps {
  onClick?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  children: ReactNode;
  className?: string;
}

function DropdownItem({
  onClick,
  disabled = false,
  destructive = false,
  children,
  className,
}: DropdownItemProps) {
  const { close } = useContext(DropdownContext);

  return (
    <button
      role="menuitem"
      disabled={disabled}
      onClick={() => {
        onClick?.();
        close();
      }}
      className={cn(
        "small-caps flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors duration-150",
        "hover:bg-linen",
        destructive
          ? "text-danger hover:bg-danger/5"
          : "text-text-primary",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ---- Separator ---- */
function DropdownSeparator() {
  return <div className="my-1 border-t border-river-rock/20" />;
}

/* ---- Label ---- */
function DropdownLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "small-caps px-3 py-1.5 text-xs font-medium text-text-secondary",
        className,
      )}
    >
      {children}
    </div>
  );
}

export {
  DropdownMenu,
  DropdownItem,
  DropdownSeparator,
  DropdownLabel,
  type DropdownMenuProps,
  type DropdownItemProps,
};
