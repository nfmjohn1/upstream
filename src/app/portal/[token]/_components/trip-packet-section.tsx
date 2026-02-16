"use client";

import { useState, useCallback } from "react";
import { Download, FileText } from "lucide-react";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { Button } from "@/components/ui/button";
import type { PortalData } from "@/lib/queries/portal";

interface TripPacketSectionProps {
  data: PortalData;
}

export function TripPacketSection({ data }: TripPacketSectionProps) {
  const [generating, setGenerating] = useState(false);

  const handleDownload = useCallback(async () => {
    setGenerating(true);

    try {
      // Dynamic import to avoid SSR issues with @react-pdf/renderer
      const [{ pdf }, { TripPacketPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./trip-packet-pdf"),
      ]);

      const blob = await pdf(<TripPacketPDF data={data} />).toBlob();

      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${data.lodge.name.replace(/\s+/g, "-")}-Trip-Packet.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setGenerating(false);
    }
  }, [data]);

  return (
    <div className="mx-auto max-w-4xl px-6">
      <ScrollReveal>
        <p className="small-caps text-sm tracking-widest text-aged-gold">
          Trip Packet
        </p>
        <h2 className="mt-4 font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Download Your Trip Information
        </h2>
        <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-text-secondary">
          Download a complete trip information packet with your booking details,
          guide assignments, suggested packing list, and lodge contact
          information.
        </p>
      </ScrollReveal>

      <ScrollReveal delay={100}>
        <div className="mt-10 flex flex-col items-center rounded-sm border border-river-rock/15 bg-white/50 px-6 py-10 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-sm bg-aged-gold/10">
            <FileText className="h-8 w-8 text-aged-gold" strokeWidth={1.2} />
          </div>

          <h3 className="mt-4 font-display text-lg font-bold text-text-primary">
            {data.lodge.name} — Trip Packet
          </h3>
          <p className="mt-1 font-body text-sm text-text-secondary">
            PDF Document
          </p>

          <Button
            className="mt-6"
            onClick={handleDownload}
            disabled={generating}
          >
            <Download className="mr-2 h-4 w-4" strokeWidth={1.5} />
            {generating ? "Generating PDF..." : "Download Trip Packet"}
          </Button>
        </div>
      </ScrollReveal>
    </div>
  );
}
