import { cn } from "@/lib/utils";
import type { ArticleStatus } from "@/lib/validation/article";

const statusStyles: Record<ArticleStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-ink-subtle/20 text-ink-muted" },
  submitted: { label: "Submitted", className: "bg-warning/15 text-warning" },
  under_review: { label: "Under review", className: "bg-warning/15 text-warning" },
  revision_requested: { label: "Revision requested", className: "bg-accent/15 text-accent" },
  approved: { label: "Approved", className: "bg-success/15 text-success" },
  published: { label: "Published", className: "bg-success/20 text-success" },
  rejected: { label: "Rejected", className: "bg-danger/15 text-danger" },
  archived: { label: "Archived", className: "bg-ink-subtle/20 text-ink-subtle" },
};

export function ArticleStatusBadge({ status }: { status: ArticleStatus }) {
  const config = statusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        config.className
      )}
    >
      {config.label}
    </span>
  );
}