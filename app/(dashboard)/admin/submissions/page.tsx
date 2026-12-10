import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { getSubmissionQueue } from "@/lib/admin/queries";
import { Card } from "@/components/ui/Card";

export const metadata = {
  title: "Submission queue",
};

export default async function SubmissionsQueuePage() {
  await requireAdmin();
  const queue = await getSubmissionQueue();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.15em] text-accent mb-2">
          Editorial
        </p>
        <h1 className="font-display text-3xl font-medium text-ink">
          Submission queue
        </h1>
        <p className="text-ink-muted mt-1">
          {queue.length === 0
            ? "No articles awaiting review."
            : `${queue.length} article${queue.length === 1 ? "" : "s"} awaiting review.`}
        </p>
      </div>

      {queue.length === 0 ? (
        <Card className="p-12 text-center">
          <h3 className="font-display text-xl font-medium text-ink mb-2">
            Queue is empty
          </h3>
          <p className="text-sm text-ink-muted">
            New writer submissions will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {queue.map((article) => {
            const author = Array.isArray(article.profiles)
              ? article.profiles[0]
              : article.profiles;
            const category = Array.isArray(article.categories)
              ? article.categories[0]
              : article.categories;

            return (
              <Link
                key={article.id}
                href={`/admin/submissions/${article.id}`}
                className="block"
              >
                <Card hoverable className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs uppercase tracking-[0.1em] text-warning font-medium">
                          {article.status.replace("_", " ")}
                        </span>
                        {article.ai_review_status === "flagged" && (
                          <span className="text-xs uppercase tracking-[0.1em] text-danger font-medium">
                            ⚠ AI flagged
                          </span>
                        )}
                        {category && (
                          <span className="text-xs text-ink-subtle">
                            {category.name}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-medium text-ink truncate mb-1">
                        {article.title}
                      </h3>
                      <p className="text-sm text-ink-muted line-clamp-2 mb-2">
                        {article.description}
                      </p>
                      <p className="text-xs text-ink-subtle">
                        by {author?.display_name ?? "Unknown"} ·{" "}
                        {article.word_count} words
                      </p>
                    </div>
                    <div className="text-xs text-ink-subtle shrink-0 text-right">
                      {new Date(article.created_at).toLocaleDateString("en-KE", {
                        day: "numeric",
                        month: "short",
                      })}
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}