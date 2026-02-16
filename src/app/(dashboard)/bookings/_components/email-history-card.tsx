"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Mail,
  Send,
  ChevronDown,
  Check,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { sendManualEmail } from "@/lib/actions/email";
import type { EmailLogListItem, EmailTemplateListItem } from "@/lib/queries/email";

function formatTimestamp(ts: string): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

interface EmailHistoryCardProps {
  bookingId: string;
  guestEmail: string | null;
  emailLogs: EmailLogListItem[];
  emailTemplates: EmailTemplateListItem[];
}

export function EmailHistoryCard({
  bookingId,
  guestEmail,
  emailLogs,
  emailTemplates,
}: EmailHistoryCardProps) {
  const { toast } = useToast();
  const [showDropdown, setShowDropdown] = useState(false);
  const [isPending, startTransition] = useTransition();

  const activeTemplates = emailTemplates.filter((t) => t.active);
  const recentLogs = emailLogs.slice(0, 5);

  const handleSend = (templateId: string, templateName: string) => {
    if (!guestEmail) {
      toast("Guest has no email address", "error");
      return;
    }

    setShowDropdown(false);
    startTransition(async () => {
      const result = await sendManualEmail({
        booking_id: bookingId,
        template_id: templateId,
        to_email: guestEmail,
      });

      if ("error" in result) {
        toast(result.error, "error");
      } else {
        toast(`"${templateName}" sent`, "success");
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle>Communications</CardTitle>
            {emailLogs.length > 0 && (
              <Badge variant="gold">{emailLogs.length}</Badge>
            )}
          </div>
          {guestEmail && activeTemplates.length > 0 && (
            <div className="relative">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowDropdown(!showDropdown)}
                disabled={isPending}
              >
                <Send className="mr-1 h-3 w-3" strokeWidth={1.5} />
                Send
                <ChevronDown className="ml-1 h-3 w-3" strokeWidth={1.5} />
              </Button>
              {showDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowDropdown(false)}
                  />
                  <div className="absolute right-0 z-20 mt-1 w-56 rounded-[2px] border border-river-rock/20 bg-white py-1 shadow-sm">
                    {activeTemplates.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleSend(t.id, t.name)}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-text-primary transition-colors hover:bg-linen"
                      >
                        <Mail
                          className="h-3 w-3 text-text-secondary"
                          strokeWidth={1.5}
                        />
                        {t.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {recentLogs.length === 0 ? (
          <p className="py-2 text-center text-sm text-text-secondary">
            No emails sent
          </p>
        ) : (
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-start justify-between gap-2 border-b border-river-rock/10 pb-2 last:border-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-text-primary">
                    {log.subject}
                  </p>
                  <p className="font-mono-upstream text-xs text-text-secondary">
                    {formatTimestamp(log.sent_at)}
                  </p>
                </div>
                {log.status === "sent" ? (
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-success"
                    strokeWidth={1.5}
                  />
                ) : (
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-danger"
                    strokeWidth={1.5}
                  />
                )}
              </div>
            ))}

            {emailLogs.length > 5 && (
              <Link
                href="/communications/logs"
                className="block text-center text-xs text-aged-gold hover:underline"
              >
                View all {emailLogs.length} emails
              </Link>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
