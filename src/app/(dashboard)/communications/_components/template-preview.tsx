"use client";

import { useMemo } from "react";
import { replaceMergeTags, SAMPLE_MERGE_CONTEXT } from "@/lib/email/merge-tags";

interface TemplatePreviewProps {
  subject: string;
  bodyHtml: string;
}

export function TemplatePreview({ subject, bodyHtml }: TemplatePreviewProps) {
  const renderedSubject = useMemo(
    () => replaceMergeTags(subject, SAMPLE_MERGE_CONTEXT),
    [subject],
  );
  const renderedHtml = useMemo(
    () => replaceMergeTags(bodyHtml, SAMPLE_MERGE_CONTEXT),
    [bodyHtml],
  );

  return (
    <div className="space-y-3">
      <div>
        <span className="small-caps block text-xs text-text-secondary">
          Subject
        </span>
        <p className="text-sm font-medium text-text-primary">
          {renderedSubject}
        </p>
      </div>
      <div className="overflow-hidden rounded-[2px] border border-river-rock/20">
        <iframe
          srcDoc={renderedHtml}
          title="Email preview"
          className="h-[500px] w-full"
          sandbox=""
          style={{ border: "none" }}
        />
      </div>
    </div>
  );
}
