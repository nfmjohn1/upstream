"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { Logo } from "./logo";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BedDouble,
  MapPin,
  Anchor,
  UtensilsCrossed,
  BarChart3,
  Mail,
  Settings,
  UserCircle,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

const navigation: NavSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Bookings", href: "/bookings", icon: CalendarDays },
      { label: "Guests", href: "/guests", icon: Users },
      { label: "Rooms", href: "/rooms", icon: BedDouble },
      { label: "Guides", href: "/guides", icon: UserCircle },
      { label: "Waters", href: "/waters", icon: MapPin },
      { label: "Equipment", href: "/equipment", icon: Anchor },
    ],
  },
  {
    title: "Management",
    items: [
      { label: "Kitchen", href: "/kitchen", icon: UtensilsCrossed },
      { label: "Reports", href: "/reports", icon: BarChart3 },
      { label: "Communications", href: "/communications", icon: Mail },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col border-r border-deep-water bg-midnight">
      {/* Logo */}
      <div className="flex h-16 items-center px-6">
        <Logo variant="light" size="md" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navigation.map((section, sIdx) => (
          <div key={sIdx} className={cn(sIdx > 0 && "mt-6")}>
            {section.title && (
              <p className="small-caps mb-2 px-3 text-[10px] font-semibold tracking-widest text-river-rock">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-[2px] px-3 py-2.5 text-sm transition-colors duration-200",
                        isActive
                          ? "text-aged-gold"
                          : "text-river-rock hover:text-text-on-dark",
                      )}
                    >
                      {/* Gold active indicator line */}
                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-r bg-aged-gold" />
                      )}
                      <item.icon
                        className="h-4 w-4 flex-shrink-0"
                        strokeWidth={1.5}
                      />
                      <span className="small-caps font-medium">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom section — lodge name */}
      <div className="border-t border-deep-water px-4 py-4">
        <p className="small-caps truncate text-xs text-river-rock">
          Madison River Lodge
        </p>
      </div>
    </aside>
  );
}
