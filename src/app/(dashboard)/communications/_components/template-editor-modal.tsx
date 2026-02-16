"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { updateTemplate } from "@/lib/actions/email";
import {
  emailTemplateSchema,
  type EmailTemplateInput,
} from "@/lib/validations/email";
import { MERGE_TAG_DEFINITIONS } from "@/lib/email/merge-tags";
import { TemplatePreview } from "./template-preview";
import type { EmailTemplate } from "@/types/database";

interface TemplateEditorModalProps {
  open: boolean;
  onClose: () => void;
  template: EmailTemplate | null;
}

const editorTabs = [
  { id: "edit", label: "Edit" },
  { id: "preview", label: "Preview" },
  { id: "tags", label: "Merge Tags" },
];

export function TemplateEditorModal({
  open,
  onClose,
  template,
}: TemplateEditorModalProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("edit");
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EmailTemplateInput>({
    resolver: zodResolver(emailTemplateSchema) as any,
    values: template
      ? {
          name: template.name,
          subject: template.subject,
          body_html: template.body_html,
          trigger_event: template.trigger_event,
          active: template.active,
        }
      : undefined,
  });

  const watchSubject = watch("subject") ?? "";
  const watchBodyHtml = watch("body_html") ?? "";

  const insertTag = (tag: string, field: "subject" | "body_html") => {
    const current = watch(field) ?? "";
    setValue(field, current + `{{${tag}}}`);
  };

  const onSubmit = async (data: EmailTemplateInput) => {
    if (!template) return;
    setSaving(true);
    const result = await updateTemplate(template.id, data);
    setSaving(false);

    if ("error" in result) {
      toast(result.error, "error");
    } else {
      toast("Template saved", "success");
      onClose();
    }
  };

  if (!template) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={template.name}
      size="xl"
    >
      <Tabs tabs={editorTabs} activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-4">
        {activeTab === "edit" && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="small-caps mb-1 block text-xs text-text-secondary">
                Template Name
              </label>
              <Input {...register("name")} />
              {errors.name && (
                <p className="mt-1 text-xs text-danger">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="small-caps mb-1 block text-xs text-text-secondary">
                Subject Line
              </label>
              <Input {...register("subject")} />
              {errors.subject && (
                <p className="mt-1 text-xs text-danger">
                  {errors.subject.message}
                </p>
              )}
              <div className="mt-1 flex flex-wrap gap-1">
                {["guest_name", "lodge_name", "check_in", "balance_due"].map(
                  (tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => insertTag(tag, "subject")}
                      className="rounded-[2px] border border-river-rock/20 bg-linen px-1.5 py-0.5 font-mono-upstream text-[10px] text-text-secondary transition-colors hover:border-aged-gold/40 hover:text-aged-gold"
                    >
                      {`{{${tag}}}`}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div>
              <label className="small-caps mb-1 block text-xs text-text-secondary">
                Body HTML
              </label>
              <Textarea
                {...register("body_html")}
                rows={18}
                className="font-mono-upstream text-xs"
              />
              {errors.body_html && (
                <p className="mt-1 text-xs text-danger">
                  {errors.body_html.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-river-rock/10 pt-4">
              <label className="flex items-center gap-2 text-sm text-text-primary">
                <input
                  type="checkbox"
                  {...register("active")}
                  className="h-4 w-4 accent-aged-gold"
                />
                Active
              </label>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  type="button"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={saving}>
                  Save Template
                </Button>
              </div>
            </div>
          </form>
        )}

        {activeTab === "preview" && (
          <TemplatePreview subject={watchSubject} bodyHtml={watchBodyHtml} />
        )}

        {activeTab === "tags" && (
          <div className="space-y-3">
            <p className="text-sm text-text-secondary">
              Click a tag to copy it. Paste it into the subject or body where
              you want the value to appear.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {MERGE_TAG_DEFINITIONS.map((def) => (
                <button
                  key={def.tag}
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`{{${def.tag}}}`);
                    toast(`Copied {{${def.tag}}}`, "info", 1500);
                  }}
                  className="flex items-center justify-between rounded-[2px] border border-river-rock/20 bg-parchment px-3 py-2 text-left transition-colors hover:border-aged-gold/40"
                >
                  <span className="font-mono-upstream text-xs text-aged-gold">
                    {`{{${def.tag}}}`}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {def.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
