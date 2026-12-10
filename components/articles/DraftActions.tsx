"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import {
  submitArticleAction,
  deleteDraftAction,
} from "@/lib/articles/actions";

export function DraftActions({
  articleId,
  status,
}: {
  articleId: string;
  status: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const canSubmit = status === "draft" || status === "revision_requested";

  function handleSubmit() {
    setError(null);
    startTransition(async () => {
      const result = await submitArticleAction(articleId);
      if (result?.error) {
        setError(result.error);
      } else if (result?.success) {
        router.refresh();
      }
    });
  }

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteDraftAction(articleId);
      // If the action errors, show it. If it succeeds, the redirect()
      // inside the Server Action navigates us away — no router.push needed.
      if (result?.error) {
        setError(result.error);
      }
    });
  }

  if (!canSubmit) {
    return (
      <div className="p-4 rounded-md bg-canvas-subtle border border-border">
        <p className="text-sm text-ink-muted">
          This article is <strong className="text-ink">{status.replace("_", " ")}</strong>.
          Further actions are managed by the editorial team.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-ink mb-3">Draft actions</h3>

      {error && (
        <div className="mb-3 rounded-md border border-danger/30 bg-danger/5 px-3 py-2">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={handleSubmit} disabled={isPending} size="md">
          {isPending ? "Submitting..." : "Submit for review"}
        </Button>

        {!isConfirmingDelete ? (
          <Button
            variant="secondary"
            onClick={() => setIsConfirmingDelete(true)}
            disabled={isPending}
            size="md"
          >
            Delete draft
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm text-ink-muted">Delete this draft?</span>
            <Button
              variant="primary"
              onClick={handleDelete}
              disabled={isPending}
              size="md"
            >
              {isPending ? "Deleting..." : "Yes, delete"}
            </Button>
            <Button
              variant="ghost"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={isPending}
              size="md"
            >
              Cancel
            </Button>
          </div>
        )}
      </div>

      <p className="text-xs text-ink-subtle mt-3">
        Submitting locks the fields until editorial review is complete. You&apos;ll
        be able to edit if a revision is requested.
      </p>
    </div>
  );
}