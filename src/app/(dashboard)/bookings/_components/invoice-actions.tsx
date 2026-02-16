"use client";

import { useState, useCallback, useTransition } from "react";
import { FileText, Download, Send, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { createInvoice, sendInvoiceEmail } from "@/lib/actions/invoices";
import type { BookingDetail } from "@/lib/queries/bookings";
import type { InvoiceListItem } from "@/lib/queries/invoices";

interface InvoiceActionsProps {
  booking: BookingDetail;
  lodgeName: string;
  lodgeLocation: string;
  invoices: InvoiceListItem[];
}

export function InvoiceActions({
  booking,
  lodgeName,
  lodgeLocation,
  invoices,
}: InvoiceActionsProps) {
  const { toast } = useToast();
  const [generating, setGenerating] = useState(false);
  const [isPending, startTransition] = useTransition();

  const latestInvoice = invoices[0] ?? null;

  const handleDownload = useCallback(
    async (invoiceNumber: string, invoiceDate: string) => {
      setGenerating(true);
      try {
        const [{ pdf }, { InvoicePDF }] = await Promise.all([
          import("@react-pdf/renderer"),
          import("@/components/invoices/invoice-pdf"),
        ]);

        const blob = await pdf(
          <InvoicePDF
            lodgeName={lodgeName}
            lodgeLocation={lodgeLocation}
            invoiceNumber={invoiceNumber}
            invoiceDate={invoiceDate}
            booking={booking}
          />,
        ).toBlob();

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${lodgeName.replace(/\s+/g, "-")}-${invoiceNumber}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error("Invoice PDF generation failed:", err);
        toast("Failed to generate invoice PDF", "error");
      } finally {
        setGenerating(false);
      }
    },
    [booking, lodgeName, lodgeLocation, toast],
  );

  const handleGenerate = useCallback(async () => {
    startTransition(async () => {
      const result = await createInvoice(booking.id);
      if ("error" in result) {
        toast(result.error, "error");
        return;
      }
      const date = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      await handleDownload(result.invoiceNumber!, date);
    });
  }, [booking.id, handleDownload, toast]);

  const handleDownloadExisting = useCallback(async () => {
    if (!latestInvoice) return;
    const date = new Date(latestInvoice.created_at).toLocaleDateString(
      "en-US",
      { month: "short", day: "numeric", year: "numeric" },
    );
    await handleDownload(latestInvoice.number, date);
  }, [latestInvoice, handleDownload]);

  const handleSend = useCallback(async () => {
    if (!booking.guest.email) {
      toast("Guest has no email address", "error");
      return;
    }
    if (!latestInvoice) return;
    startTransition(async () => {
      const result = await sendInvoiceEmail(
        latestInvoice.id,
        booking.guest.email!,
      );
      if ("error" in result) {
        toast(result.error, "error");
      } else {
        toast(
          `Invoice ${latestInvoice.number} sent to ${booking.guest.email}`,
          "success",
        );
      }
    });
  }, [booking.guest.email, latestInvoice, toast]);

  const disabled = generating || isPending;

  // No invoice exists — show Generate button
  if (!latestInvoice) {
    return (
      <div className="border-t border-river-rock/10 pt-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handleGenerate}
          disabled={disabled}
          className="w-full"
        >
          <FileText className="mr-2 h-4 w-4" strokeWidth={1.5} />
          {disabled ? "Generating..." : "Generate Invoice"}
        </Button>
      </div>
    );
  }

  // Invoice exists — show Download + Send buttons
  return (
    <div className="border-t border-river-rock/10 pt-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="small-caps text-xs text-text-secondary">Invoice</span>
        <div className="flex items-center gap-2">
          <Badge variant="gold">{latestInvoice.number}</Badge>
          {latestInvoice.sent_at && (
            <span className="flex items-center gap-1 text-xs text-success">
              <Check className="h-3 w-3" strokeWidth={2} />
              Sent
            </span>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleDownloadExisting}
          disabled={disabled}
          className="flex-1"
        >
          <Download className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
          {generating ? "Generating..." : "Download PDF"}
        </Button>
        {booking.guest.email && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleSend}
            disabled={disabled}
            className="flex-1"
          >
            <Send className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
            {isPending ? "Sending..." : "Email Invoice"}
          </Button>
        )}
      </div>
    </div>
  );
}
