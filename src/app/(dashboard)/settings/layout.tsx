"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { PageHeader } from "@/components/ui/page-header";
import { CreditCard, Receipt } from "lucide-react";

const settingsTabs = [
  { href: "/settings/payments", label: "Payments", icon: CreditCard },
  { href: "/settings/billing", label: "Billing", icon: Receipt },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        subtitle="Manage your lodge's payment processing and subscription."
      />

      <nav className="flex gap-0 border-b border-river-rock/20">
        {settingsTabs.map((tab) => {
          const isActive = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "small-caps relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-200",
                isActive
                  ? "text-aged-gold"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              <tab.icon className="h-4 w-4" strokeWidth={1.5} />
              {tab.label}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-aged-gold" />
              )}
            </Link>
          );
        })}
      </nav>

      {children}
    </div>
  );
}
