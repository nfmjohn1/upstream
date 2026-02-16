"use client";

import { useState, useTransition } from "react";
import {
  Mail,
  Eye,
  Pencil,
  Send,
  ClipboardList,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { toggleTemplateActive, sendTestEmail } from "@/lib/actions/email";
import { TemplateEditorModal } from "./template-editor-modal";
import type { EmailTemplateListItem } from "@/lib/queries/email";
import type { EmailTemplate } from "@/types/database";
import Link from "next/link";

const filterTabs = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "inactive", label: "Inactive" },
];

const TRIGGER_LABELS: Record<string, string> = {
  booking_confirmed: "On Booking Confirmed",
  balance_due_reminder: "Before Arrival",
  pre_trip_welcome: "Before Arrival",
  pre_registration_request: "Before Arrival",
  arrival_reminder: "Before Arrival",
  post_trip_thankyou: "After Checkout",
  off_season_followup: "Off-Season",
};

interface TemplatesShellProps {
  templates: EmailTemplateListItem[];
  /** Full template objects for editor (fetched on server). */
  templatesFull: EmailTemplate[];
}

export function TemplatesShell({
  templates,
  templatesFull,
}: TemplatesShellProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("all");
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(
    null,
  );
  const [testModal, setTestModal] = useState<{
    templateId: string;
    name: string;
  } | null>(null);
  const [testEmail, setTestEmail] = useState("");
  const [isPending, startTransition] = useTransition();

  const filtered = templates.filter((t) => {
    if (activeTab === "active") return t.active;
    if (activeTab === "inactive") return !t.active;
    return true;
  });

  const handleToggle = (id: string, currentActive: boolean) => {
    startTransition(async () => {
      const result = await toggleTemplateActive(id, !currentActive);
      if ("error" in result) {
        toast(result.error, "error");
      } else {
        toast(
          currentActive ? "Template deactivated" : "Template activated",
          "success",
        );
      }
    });
  };

  const handleTestSend = async () => {
    if (!testModal || !testEmail) return;
    const result = await sendTestEmail({
      template_id: testModal.templateId,
      to_email: testEmail,
    });
    if ("error" in result) {
      toast(result.error, "error");
    } else {
      toast("Test email sent", "success");
      setTestModal(null);
      setTestEmail("");
    }
  };

  const openEditor = (id: string) => {
    const full = templatesFull.find((t) => t.id === id) ?? null;
    setEditingTemplate(full);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Communications"
        subtitle="Manage email templates for the guest booking lifecycle"
        actions={
          <Link href="/communications/logs">
            <Button variant="secondary" size="sm">
              <ClipboardList
                className="mr-1.5 h-3.5 w-3.5"
                strokeWidth={1.5}
              />
              Email Logs
            </Button>
          </Link>
        }
      />

      <Tabs tabs={filterTabs} activeTab={activeTab} onChange={setActiveTab} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((template) => (
          <Card key={template.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <CardTitle className="truncate text-base">
                    {template.name}
                  </CardTitle>
                  {template.trigger_event && (
                    <Badge variant="gold" className="mt-1">
                      {TRIGGER_LABELS[template.trigger_event] ??
                        template.trigger_event}
                    </Badge>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle(template.id, template.active)}
                  className="flex-shrink-0 text-text-secondary transition-colors hover:text-aged-gold"
                  title={template.active ? "Deactivate" : "Activate"}
                >
                  {template.active ? (
                    <ToggleRight
                      className="h-5 w-5 text-success"
                      strokeWidth={1.5}
                    />
                  ) : (
                    <ToggleLeft className="h-5 w-5" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-4 truncate font-mono-upstream text-xs text-text-secondary">
                {template.subject}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEditor(template.id)}
                >
                  <Pencil
                    className="mr-1 h-3 w-3"
                    strokeWidth={1.5}
                  />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setTestModal({
                      templateId: template.id,
                      name: template.name,
                    })
                  }
                >
                  <Send
                    className="mr-1 h-3 w-3"
                    strokeWidth={1.5}
                  />
                  Test
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center">
          <Mail
            className="mx-auto mb-4 h-10 w-10 text-river-rock/40"
            strokeWidth={1.5}
          />
          <p className="text-sm text-text-secondary">
            {activeTab === "inactive"
              ? "No inactive templates"
              : "No templates found"}
          </p>
        </div>
      )}

      {/* Editor Modal */}
      <TemplateEditorModal
        open={!!editingTemplate}
        onClose={() => setEditingTemplate(null)}
        template={editingTemplate}
      />

      {/* Test Send Modal */}
      <Modal
        open={!!testModal}
        onClose={() => {
          setTestModal(null);
          setTestEmail("");
        }}
        title={`Test Send: ${testModal?.name ?? ""}`}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">
            Send a test email with sample data to verify the template looks
            correct.
          </p>
          <div>
            <label className="small-caps mb-1 block text-xs text-text-secondary">
              Send To
            </label>
            <Input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setTestModal(null);
                setTestEmail("");
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleTestSend}
              disabled={!testEmail}
            >
              <Send className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
              Send Test
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
