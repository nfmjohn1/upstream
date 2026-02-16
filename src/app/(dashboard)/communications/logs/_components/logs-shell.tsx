"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import type { EmailLogListItem } from "@/lib/queries/email";

const filterTabs = [
  { id: "all", label: "All" },
  { id: "sent", label: "Sent" },
  { id: "failed", label: "Failed" },
];

function formatTimestamp(ts: string): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

interface LogsShellProps {
  logs: EmailLogListItem[];
}

export function LogsShell({ logs }: LogsShellProps) {
  const [activeTab, setActiveTab] = useState("all");

  const filtered = logs.filter((l) => {
    if (activeTab === "sent") return l.status === "sent";
    if (activeTab === "failed") return l.status === "failed";
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/communications">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" strokeWidth={1.5} />
            Templates
          </Button>
        </Link>
      </div>

      <PageHeader
        title="Email Logs"
        subtitle={`${logs.length} emails sent`}
      />

      <Tabs tabs={filterTabs} activeTab={activeTab} onChange={setActiveTab} />

      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <Mail
            className="mx-auto mb-4 h-10 w-10 text-river-rock/40"
            strokeWidth={1.5}
          />
          <p className="text-sm text-text-secondary">
            {activeTab === "failed"
              ? "No failed emails"
              : "No emails sent yet"}
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Recipient</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Guest</TableHead>
              <TableHead>Template</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((log) => (
              <TableRow key={log.id}>
                <TableCell mono>{formatTimestamp(log.sent_at)}</TableCell>
                <TableCell>
                  <span className="text-sm">{log.to_email}</span>
                </TableCell>
                <TableCell>
                  <span className="max-w-[200px] truncate text-sm">
                    {log.subject}
                  </span>
                </TableCell>
                <TableCell>
                  {log.guest_name ? (
                    <span className="text-sm">{log.guest_name}</span>
                  ) : (
                    <span className="text-sm text-text-secondary">—</span>
                  )}
                </TableCell>
                <TableCell>
                  {log.template_name ? (
                    <Badge variant="default">{log.template_name}</Badge>
                  ) : (
                    <span className="text-sm text-text-secondary">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      log.status === "sent"
                        ? "success"
                        : log.status === "failed"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {log.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
