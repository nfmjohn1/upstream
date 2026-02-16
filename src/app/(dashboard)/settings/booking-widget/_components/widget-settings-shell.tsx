"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface WidgetSettingsShellProps {
  slug: string;
  lodgeName: string;
  stripeConnected: boolean;
  appUrl: string;
}

export function WidgetSettingsShell({
  slug,
  lodgeName,
  stripeConnected,
  appUrl,
}: WidgetSettingsShellProps) {
  const [copied, setCopied] = useState<"iframe" | "script" | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const widgetUrl = `${appUrl}/widget/${slug}`;

  const iframeCode = `<iframe
  src="${widgetUrl}"
  width="100%"
  height="700"
  style="border: none; border-radius: 2px;"
  title="Book your stay at ${lodgeName}"
  allow="payment"
  loading="lazy"
></iframe>`;

  const scriptCode = `<script
  src="${appUrl}/widget-embed.js"
  data-lodge="${slug}"
  data-height="700"
></script>`;

  const copyToClipboard = (text: string, type: "iframe" | "script") => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Status banner */}
      {!stripeConnected && (
        <div className="rounded-[2px] border border-warning/30 bg-warning/10 p-4">
          <p className="text-sm font-medium text-copper">
            Stripe is not connected. The booking widget requires Stripe to
            process payments.{" "}
            <a
              href="/settings/payments"
              className="underline underline-offset-2"
            >
              Connect Stripe &rarr;
            </a>
          </p>
        </div>
      )}

      {/* Widget URL */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Booking Widget</CardTitle>
            <Badge variant={stripeConnected ? "success" : "warning"}>
              {stripeConnected ? "Active" : "Requires Stripe"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-text-secondary">
            Embed this widget on your lodge&apos;s website so guests can book
            directly. The widget handles date selection, room/package picking,
            guest details, and Stripe payment.
          </p>

          <div className="mt-4">
            <label className="small-caps block text-xs font-medium text-text-secondary">
              Widget URL
            </label>
            <div className="mt-1 flex items-center gap-2">
              <code className="flex-1 rounded-[2px] border border-river-rock/20 bg-parchment px-3 py-2 font-mono text-xs text-text-primary">
                {widgetUrl}
              </code>
              <a
                href={widgetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="small-caps rounded-[2px] border border-river-rock/30 px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:border-aged-gold hover:text-aged-gold"
              >
                Open
              </a>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Embed codes */}
      <Card>
        <CardHeader>
          <CardTitle>Embed Code</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-text-secondary">
            Choose one of these methods to add the booking widget to your
            website. Both produce the same result.
          </p>

          {/* iframe embed */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label className="small-caps text-xs font-medium text-text-secondary">
                Option 1: iframe Embed
              </label>
              <button
                onClick={() => copyToClipboard(iframeCode, "iframe")}
                className="small-caps rounded-[2px] border border-river-rock/30 px-2.5 py-1 text-[10px] font-medium text-text-secondary transition-colors hover:border-aged-gold hover:text-aged-gold"
              >
                {copied === "iframe" ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="mt-1.5 overflow-x-auto rounded-[2px] border border-river-rock/20 bg-midnight p-3 font-mono text-xs text-parchment">
              {iframeCode}
            </pre>
          </div>

          {/* Script embed */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label className="small-caps text-xs font-medium text-text-secondary">
                Option 2: Script Tag (auto-sizing)
              </label>
              <button
                onClick={() => copyToClipboard(scriptCode, "script")}
                className="small-caps rounded-[2px] border border-river-rock/30 px-2.5 py-1 text-[10px] font-medium text-text-secondary transition-colors hover:border-aged-gold hover:text-aged-gold"
              >
                {copied === "script" ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="mt-1.5 overflow-x-auto rounded-[2px] border border-river-rock/20 bg-midnight p-3 font-mono text-xs text-parchment">
              {scriptCode}
            </pre>
            <p className="mt-1 text-[10px] text-text-secondary">
              The script tag automatically creates an iframe and resizes it as
              the guest navigates through the booking steps.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Preview</CardTitle>
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="small-caps rounded-[2px] border border-river-rock/30 px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-aged-gold hover:text-aged-gold"
            >
              {showPreview ? "Hide" : "Show Preview"}
            </button>
          </div>
        </CardHeader>
        {showPreview && (
          <CardContent>
            <div className="overflow-hidden rounded-[2px] border border-river-rock/20">
              <iframe
                src={widgetUrl}
                className="h-[700px] w-full border-none"
                title="Widget Preview"
                loading="lazy"
              />
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
