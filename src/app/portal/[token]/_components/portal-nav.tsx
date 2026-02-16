"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils/cn";
import {
  FileText,
  Users,
  CreditCard,
  PenTool,
  ClipboardList,
  Upload,
  BookOpen,
  Cloud,
  CheckCircle2,
} from "lucide-react";

interface PortalNavProps {
  completion: {
    waiver: boolean;
    questionnaire: boolean;
    documents: boolean;
    payment: boolean;
  };
}

const sections = [
  { id: "details", label: "Details", icon: FileText },
  { id: "guides", label: "Guides", icon: Users },
  { id: "payments", label: "Payment", icon: CreditCard, completionKey: "payment" as const },
  { id: "waiver", label: "Waiver", icon: PenTool, completionKey: "waiver" as const },
  { id: "questionnaire", label: "Pre-Trip", icon: ClipboardList, completionKey: "questionnaire" as const },
  { id: "documents", label: "Documents", icon: Upload, completionKey: "documents" as const },
  { id: "trip-packet", label: "Trip Packet", icon: BookOpen },
  { id: "weather", label: "Weather", icon: Cloud },
];

export function PortalNav({ completion }: PortalNavProps) {
  const [activeSection, setActiveSection] = useState("details");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );

    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-river-rock/15 bg-parchment/95 backdrop-blur-sm">
      <div className="mx-auto max-w-4xl">
        <div className="scrollbar-hide flex items-center gap-1 overflow-x-auto px-4 py-2">
          {sections.map((section) => {
            const isActive = activeSection === section.id;
            const isComplete =
              section.completionKey && completion[section.completionKey];

            return (
              <button
                key={section.id}
                onClick={() => scrollTo(section.id)}
                className={cn(
                  "group relative flex shrink-0 items-center gap-1.5 rounded-sm px-3 py-2 transition-colors",
                  isActive
                    ? "bg-aged-gold/10 text-aged-gold"
                    : "text-text-secondary hover:text-text-primary",
                )}
              >
                {isComplete ? (
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-success"
                    strokeWidth={1.5}
                  />
                ) : (
                  <section.icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                <span className="small-caps text-xs tracking-wider">
                  {section.label}
                </span>
                {/* Active indicator */}
                {isActive && (
                  <span className="absolute inset-x-3 -bottom-2 h-px bg-aged-gold" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
