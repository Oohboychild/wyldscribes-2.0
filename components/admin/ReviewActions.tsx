"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Label } from "@/components/ui/Label";
import {
  approveArticleAction,
  rejectArticleAction,
  requestRevisionAction,
  publishArticleAction,
  type AdminActionState,
} from "@/lib/admin/actions";

type Mode = "idle" | "reject" | "revision";

export function ReviewActions({
  articleId,
  status,
}: {
  articleId: string;
  status: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("idle");
  const [approveError, setApproveError] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);

  // Reject action state
  const [rejectState, rejectFormAction, rejectPending] = useActionState<
    AdminActionState,
    FormData
  >((prev, formData) => rejectArticleAction(articleId, prev, formData), null);

  // Revision action state
  const [revisionState, revisionFormAction, revisionPending] = useActionState<
    AdminActionState,
    FormData
  >((prev, formData) => requestRevisionAction(articleId, prev, formData), null);

  // After reject/revision succeeds, navigate away
  if (rejectState?.success || revisionState?.success) {
    router.push("/admin/submissions");
  }

  async function handleApprove() {
    setApproveError(null);
    const result = await approveArticleAction(articleId, new FormData());
    if (result?.error) setApproveError(result.error);
    else router.refresh();
  }

  async function handlePublish() {
    setPublishError(null);
    const result = await publishArticleAction(articleId);
    if (result?.error) setPublishError(result.error);
    else router.refresh();
  }

  // ── Submitted / Under review: full review UI ─────────────────
  if (status === "submitted" || status === "under_review") {
    return (
      <div className="space-y-4">
        {(approveError || publishError) && (
          <div className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2">
            <p className="text-sm text-danger">{approveError || publishError}</p>
          </div>
        )}

        {mode === "idle" && (
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleApprove} size="lg">
              Approve article
            </Button>
            <Button
              onClick={() => setMode("revision")}
              variant="secondary"
              size="lg"
            >
              Request revision
            </Button>
            <Button
              onClick={() => setMode("reject")}
              variant="secondary"
              size="lg"
            >
              Reject
            </Button>
          </div>
        )}

        {mode === "reject" && (
          <form action={rejectFormAction} className="space-y-4 max-w-lg">
            <div>
              <Label htmlFor="reject-feedback">
                Rejection feedback (required)
              </Label>
              <Textarea
                id="reject-feedback"
                name="feedback"
                rows={4}
                placeholder="Explain why this article is being rejected. The writer will see this."
                required
              />
              {rejectState?.fieldErrors?.feedback && (
                <p className="text-sm text-danger mt-1.5">
                  {rejectState.fieldErrors.feedback}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={rejectPending} size="md">
                {rejectPending ? "Rejecting..." : "Confirm rejection"}
              </Button>
              <Button
                type="button"
                onClick={() => setMode("idle")}
                variant="ghost"
                size="md"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {mode === "revision" && (
          <form action={revisionFormAction} className="space-y-4 max-w-lg">
            <div>
              <Label htmlFor="revision-feedback">
                Revision feedback (required)
              </Label>
              <Textarea
                id="revision-feedback"
                name="feedback"
                rows={4}
                placeholder="Tell the writer what needs to change. Be specific and helpful."
                required
              />
              {revisionState?.fieldErrors?.feedback && (
                <p className="text-sm text-danger mt-1.5">
                  {revisionState.fieldErrors.feedback}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={revisionPending} size="md">
                {revisionPending ? "Sending..." : "Request revision"}
              </Button>
              <Button
                type="button"
                onClick={() => setMode("idle")}
                variant="ghost"
                size="md"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    );
  }

  // ── Approved: can publish ─────────────────────────────────────
  if (status === "approved") {
    return (
      <div className="space-y-4">
        {publishError && (
          <div className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2">
            <p className="text-sm text-danger">{publishError}</p>
          </div>
        )}
        <Button onClick={handlePublish} size="lg">
          Publish article
        </Button>
      </div>
    );
  }

  // ── Terminal states ──────────────────────────────────────────
  return (
    <div className="p-4 rounded-md bg-canvas-subtle border border-border">
      <p className="text-sm text-ink-muted">
        This article is{" "}
        <strong className="text-ink">{status.replace("_", " ")}</strong>. No
        further actions available.
      </p>
    </div>
  );
}