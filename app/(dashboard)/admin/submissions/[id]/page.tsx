import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getArticleForReview } from "@/lib/admin/queries";
import { Card } from "@/components/ui/Card";
import { ArticleStatusBadge } from "@/components/articles/ArticleStatusBadge";
import { ReviewActions } from "@/components/admin/ReviewActions";
import type { ArticleStatus } from "@/lib/validation/article";

export const metadata = {
  title: "Review article",
};

export default async function ReviewArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const article = await getArticleForReview(id);

  if (!article) notFound();

  const author = Array.isArray(article.profiles)
    ? article.profiles[0]
    : article.profiles;
  const category = Array.isArray(article.categories)
    ? article.categories[0]
    : article.categories;
  const history = Array.isArray(article.article_submissions)
    ? article.article_submissions
    : [];

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        href="/admin/submissions"
        className="text-sm text-ink-muted hover:text-ink transition-colors"
      >
        ← Back to queue
      </Link>

      {/* Header */}
      <header className="mt-6 mb-8 pb-8 border-b border-border">
        <div className="flex items-center gap-3 mb-3">
          <ArticleStatusBadge status={article.status as ArticleStatus} />
          {category && (
            <span className="text-xs uppercase tracking-[0.15em] text-ink-muted">
              {category.name}
            </span>
          )}
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-medium text-ink leading-[1.15] mb-3">
          {article.title}
        </h1>
        <p className="text-ink-muted leading-relaxed mb-4">
          {article.description}
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-ink-subtle">
          <span>by {author?.display_name ?? "Unknown"}</span>
          <span>·</span>
          <span>{article.word_count} words</span>
          <span>·</span>
          <span>{article.reading_time_minutes} min read</span>
          <span>·</span>
          <span>
            {Number(article.price_kes) > 0
              ? `KES ${Number(article.price_kes).toFixed(0)}`
              : "Free"}
          </span>
        </div>
      </header>

      {/* AI review note (Phase 7.5 will populate this) */}
      {article.ai_review_status === "pending" && (
        <div className="mb-6 p-3 rounded-md bg-canvas-subtle border border-border">
          <p className="text-xs text-ink-muted">
            <strong className="text-ink">AI safety scan:</strong> pending. Full
            AI review comes in Phase 7.5. For now, review the content manually.
          </p>
        </div>
      )}

      {article.ai_review_status === "flagged" && (
        <div className="mb-6 p-3 rounded-md bg-danger/5 border border-danger/30">
          <p className="text-sm text-danger mb-2">
            <strong>AI flagged this article.</strong> Review carefully before
            approving.
          </p>
          {article.ai_review_reasoning && (
            <p className="text-xs text-danger/80">
              {article.ai_review_reasoning}
            </p>
          )}
        </div>
      )}

      {/* Article content */}
      <article
        className="prose-reader mb-12"
        dangerouslySetInnerHTML={{ __html: article.content_html ?? "" }}
      />

      {/* Action panel */}
      <div className="border-t border-border pt-8 mb-8">
        <h2 className="font-display text-xl font-medium text-ink mb-4">
          Editorial decision
        </h2>
        <ReviewActions articleId={article.id} status={article.status} />
      </div>

      {/* Submission history */}
      {history.length > 0 && (
        <div className="border-t border-border pt-8">
          <h2 className="font-display text-xl font-medium text-ink mb-4">
            History
          </h2>
          <div className="space-y-2">
            {history
              .slice()
              .reverse()
              .map((entry) => (
                <div
                  key={entry.id}
                  className="text-sm p-3 rounded-md bg-canvas-subtle border border-border"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-ink capitalize">
                      {entry.action.replace("_", " ")}
                    </span>
                    <span className="text-xs text-ink-subtle">
                      {new Date(entry.created_at).toLocaleString("en-KE")}
                    </span>
                  </div>
                  {entry.feedback && (
                    <p className="text-ink-muted mt-1">{entry.feedback}</p>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}