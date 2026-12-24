"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckmarkCircle02Icon, CloudUploadIcon } from "@hugeicons/core-free-icons";
import type { TaskApplication } from "@/lib/types/database";
import { Badge, getStatusBadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { AppIcon } from "@/components/ui/icon";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Spinner } from "@/components/ui/loader";
import { formatINR, statusLabel } from "@/lib/format";

export function SubmissionWorkbench({ application }: { application: TaskApplication }) {
  const router = useRouter();
  const fields = application.task?.submission_schema?.fields ?? [
    { id: "deliverable_url", label: "Upload media file", type: "file", required: true },
    { id: "notes", label: "Session context notes", type: "textarea", required: false },
  ];

  const [payload, setPayload] = useState<Record<string, string>>(
    application.submission_payload ?? {}
  );
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadedFileNames, setUploadedFileNames] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<"draft" | "submit" | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "error" | "success"; text: string } | null>(
    null
  );
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const locked = ["submitted", "under_review", "approved"].includes(application.status);

  async function handleFileUpload(fieldId: string, file: File) {
    setFeedback(null);
    setUploadingField(fieldId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("applicationId", application.id);

      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          tone: "error",
          text: json.error || "File upload failed. Check file size (max 25 MB) and format.",
        });
        return;
      }

      setPayload((prev) => ({ ...prev, [fieldId]: json.path || json.url }));
      setUploadedFileNames((prev) => ({ ...prev, [fieldId]: json.fileName || file.name }));
      setFeedback({
        tone: "success",
        text: `${file.name} uploaded. Save draft or submit your task below.`,
      });
    } finally {
      setUploadingField(null);
    }
  }

  async function save(mode: "draft" | "submit") {
    setFeedback(null);
    if (mode === "submit") {
      for (const f of fields) {
        if (f.required && !payload[f.id]?.trim()) {
          setFeedback({ tone: "error", text: `${f.label} is required before submitting.` });
          return;
        }
      }
    }

    setSaving(mode);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: application.id,
          mode,
          payload,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ tone: "error", text: json.error || "Could not save your work right now." });
        return;
      }

      setFeedback({
        tone: "success",
        text: mode === "submit" ? "Submitted for quality review." : "Draft saved.",
      });
      router.refresh();
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--color-rule)]">
        <div>
          <h3 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            {application.task?.title || "Assignment"}
          </h3>
          <p className="fig text-[length:var(--text-xs)] text-[var(--color-muted)] mt-1">
            Milestone reward: {formatINR(application.task?.reward_inr_snapshot ?? 0)}
          </p>
        </div>
        <Badge variant={getStatusBadgeVariant(application.status)}>
          {statusLabel(application.status)}
        </Badge>
      </div>

      {application.reviewer_notes ? (
        <div className="p-4 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[length:var(--text-sm)] text-[var(--color-ink-2)]">
          <strong className="font-semibold text-[var(--color-ink)]">Review feedback:</strong>{" "}
          {application.reviewer_notes}
        </div>
      ) : null}

      <div className="flex flex-col gap-4">
        {fields.map((field) => {
          const isUploadField = field.type === "file" || field.type === "url";
          if (field.type === "textarea") {
            return (
              <Textarea
                key={field.id}
                label={`${field.label}${field.required ? "" : " (optional)"}`}
                disabled={locked}
                value={payload[field.id] ?? ""}
                onChange={(e) => setPayload((p) => ({ ...p, [field.id]: e.target.value }))}
              />
            );
          }

          if (isUploadField) {
            const currentVal = payload[field.id] ?? "";
            const isUploading = uploadingField === field.id;
            const fileName = uploadedFileNames[field.id];

            return (
              <div key={field.id} className="flex flex-col gap-2">
                <label className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
                  {field.label}
                  {field.required ? "" : " (optional)"}
                </label>

                <div className="rounded-[var(--radius-input)] border border-dashed border-[var(--color-rule-2)] bg-[var(--color-paper-2)]/60 p-4 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-[length:var(--text-xs)] text-[var(--color-ink-2)]">
                      {fileName
                        ? `Uploaded: ${fileName}`
                        : currentVal
                          ? `Attached: ${currentVal.split("/").pop() || "File saved"}`
                          : "Upload photo, video, audio clip, PDF, or ZIP (up to 25 MB)"}
                    </div>

                    {!locked ? (
                      <>
                        <input
                          ref={(el) => {
                            fileInputRefs.current[field.id] = el;
                          }}
                          type="file"
                          accept={field.accept || "image/*,video/*,audio/*,.pdf,.zip"}
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleFileUpload(field.id, f);
                            e.target.value = "";
                          }}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          disabled={isUploading}
                          onClick={() => fileInputRefs.current[field.id]?.click()}
                        >
                          {isUploading ? (
                            <>
                              <Spinner size={14} />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <AppIcon icon={CloudUploadIcon} size={15} />
                              <span>Choose file</span>
                            </>
                          )}
                        </Button>
                      </>
                    ) : null}
                  </div>

                  {field.type === "url" && !locked ? (
                    <Input
                      type="text"
                      value={currentVal}
                      onChange={(e) => setPayload((p) => ({ ...p, [field.id]: e.target.value }))}
                      placeholder="Or paste an uploaded file link"
                    />
                  ) : null}
                </div>
              </div>
            );
          }

          return (
            <Input
              key={field.id}
              label={`${field.label}${field.required ? "" : " (optional)"}`}
              type="text"
              disabled={locked}
              value={payload[field.id] ?? ""}
              onChange={(e) => setPayload((p) => ({ ...p, [field.id]: e.target.value }))}
            />
          );
        })}
      </div>

      {feedback?.tone === "error" ? <ErrorBanner message={feedback.text} /> : null}

      {feedback?.tone === "success" ? (
        <div
          role="status"
          className="rounded-[var(--radius-input)] border border-[var(--color-success)]/30 bg-[var(--color-accent-soft)] px-4 py-3 flex items-center gap-2 text-[length:var(--text-sm)] font-medium text-[var(--color-success)]"
        >
          <AppIcon icon={CheckmarkCircle02Icon} size={17} />
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {!locked ? (
        <div className="flex flex-wrap gap-3 pt-1">
          <Button
            type="button"
            variant="secondary"
            loading={saving === "draft"}
            disabled={saving !== null || uploadingField !== null}
            onClick={() => save("draft")}
          >
            Save draft
          </Button>
          <Button
            type="button"
            loading={saving === "submit"}
            disabled={saving !== null || uploadingField !== null}
            onClick={() => save("submit")}
          >
            Submit for review
          </Button>
        </div>
      ) : null}
    </div>
  );
}
