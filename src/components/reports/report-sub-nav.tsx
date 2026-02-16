"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const TABS = [
  { label: "Overview", href: "/reports" },
  { label: "Revenue", href: "/reports/revenue" },
  { label: "Occupancy", href: "/reports/occupancy" },
  { label: "Guides", href: "/reports/guides" },
  { label: "Agency", href: "/reports/agency" },
];

export function ReportSubNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 border-b border-river-rock/20 pb-0">
      {TABS.map((tab) => {
        const isActive =
          tab.href === "/reports"
            ? pathname === "/reports"
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "small-caps relative px-4 py-2.5 text-xs font-medium transition-colors",
              isActive
                ? "text-aged-gold"
                : "text-text-secondary hover:text-text-primary",
            )}
          >
            {tab.label}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-aged-gold" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
