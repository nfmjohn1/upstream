"use client";

import type { PortalData } from "@/lib/queries/portal";
import { Phone, Mail, Globe } from "lucide-react";

interface PortalFooterProps {
  lodge: PortalData["lodge"];
}

export function PortalFooter({ lodge }: PortalFooterProps) {
  return (
    <footer className="border-t border-river-rock/15 bg-midnight">
      <div className="mx-auto max-w-4xl px-6 py-16">
        {/* Lodge name */}
        <div className="text-center">
          <h3 className="display-caps text-sm tracking-[0.2em] text-aged-gold">
            {lodge.name}
          </h3>
          {lodge.location && (
            <p className="mt-2 font-body text-sm text-text-on-dark/50">
              {lodge.location}
            </p>
          )}
        </div>

        {/* Contact info */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-text-on-dark/60">
          {lodge.phone && (
            <a
              href={`tel:${lodge.phone}`}
              className="flex items-center gap-2 font-body text-sm transition-colors hover:text-aged-gold"
            >
              <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
              {lodge.phone}
            </a>
          )}
          {lodge.email && (
            <a
              href={`mailto:${lodge.email}`}
              className="flex items-center gap-2 font-body text-sm transition-colors hover:text-aged-gold"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
              {lodge.email}
            </a>
          )}
          {lodge.website && (
            <a
              href={lodge.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 font-body text-sm transition-colors hover:text-aged-gold"
            >
              <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />
              Website
            </a>
          )}
        </div>

        {/* Decorative line */}
        <div className="mx-auto mt-10 h-px w-16 bg-text-on-dark/10" />

        {/* Powered by */}
        <p className="mt-6 text-center font-body text-xs text-text-on-dark/30">
          Powered by{" "}
          <span className="display-caps text-[10px] tracking-[0.15em] text-text-on-dark/40">
            Upstream
          </span>
        </p>
      </div>
    </footer>
  );
}
