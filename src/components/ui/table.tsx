import { cn } from "@/lib/utils/cn";

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

export function Table({ children, className }: TableProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table
        className={cn(
          "w-full border-collapse text-sm",
          className,
        )}
      >
        {children}
      </table>
    </div>
  );
}

export function TableHeader({
  children,
  className,
}: TableProps) {
  return (
    <thead
      className={cn(
        "border-b border-river-rock/30",
        className,
      )}
    >
      {children}
    </thead>
  );
}

export function TableBody({ children, className }: TableProps) {
  return <tbody className={cn(className)}>{children}</tbody>;
}

export function TableRow({
  children,
  className,
  clickable,
  onClick,
}: TableProps & { clickable?: boolean; onClick?: () => void }) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        "border-b border-river-rock/10 transition-colors duration-150",
        "even:bg-linen/50",
        clickable && "cursor-pointer hover:bg-aged-gold/5",
        className,
      )}
    >
      {children}
    </tr>
  );
}

export function TableHead({
  children,
  className,
  align = "left",
}: {
  children: React.ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
}) {
  return (
    <th
      className={cn(
        "small-caps px-4 py-3 text-xs font-semibold text-text-secondary",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function TableCell({
  children,
  className,
  mono,
  align = "left",
  colSpan,
}: {
  children: React.ReactNode;
  className?: string;
  mono?: boolean;
  align?: "left" | "right" | "center";
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={cn(
        "px-4 py-3 text-text-primary",
        mono && "font-mono-upstream",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className,
      )}
    >
      {children}
    </td>
  );
}
