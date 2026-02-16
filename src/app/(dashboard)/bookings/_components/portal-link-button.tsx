"use client";

import { useState } from "react";
import { ExternalLink, Copy, Check, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generatePortalToken } from "@/lib/actions/portal";

interface PortalLinkButtonProps {
  bookingId: string;
  portalToken: string | null;
}

export function PortalLinkButton({
  bookingId,
  portalToken,
}: PortalLinkButtonProps) {
  const [token, setToken] = useState(portalToken);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const portalUrl = token
    ? `${window.location.origin}/portal/${token}`
    : null;

  const handleGenerate = async () => {
    setGenerating(true);
    const result = await generatePortalToken(bookingId);
    if (result.success && result.token) {
      setToken(result.token);
    }
    setGenerating(false);
  };

  const handleCopy = async () => {
    if (!portalUrl) return;
    await navigator.clipboard.writeText(portalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Guest Portal</CardTitle>
      </CardHeader>
      <CardContent>
        {token ? (
          <div className="space-y-3">
            <p className="text-sm text-text-secondary">
              Share this link with your guest:
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="mr-1.5 h-3.5 w-3.5 text-success" strokeWidth={1.5} />
                ) : (
                  <Copy className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                {copied ? "Copied!" : "Copy Link"}
              </Button>
              <a
                href={`/portal/${token}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-text-secondary">
              Generate a portal link for this guest to view their booking,
              sign waivers, and make payments.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleGenerate}
              disabled={generating}
            >
              <Link2 className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
              {generating ? "Generating..." : "Generate Portal Link"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
