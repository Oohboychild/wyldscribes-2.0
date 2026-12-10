import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireWriter } from "@/lib/auth/guards";
import { getArticleById } from "@/lib/articles/queries";
import { Card } from "@/components/ui/Card";
import { ArticleStatusBadge } from "@/components/articles/ArticleStatusBadge";
import type { ArticleStatus } from "@/lib/validation/article";

export const metadata = {
  title: "View article",
};

export default async function ViewArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireWriter();
  const { id } = await params;
  const article = await getArticleById(id);

  if (!article) notFound();

  if (article.status === "draft" || article.status === "revision_requested") {
    redirect(`/dashboard/writer/${article.id}/edit`);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href="/dashboard/writer"
        className="text-sm text-ink-muted hover:text-ink transition-colors"
      >
        ← Back to dashboard
      </Link>

      <div className="mt-4 mb-8">
        <div className="flex items-center gap-3 mb-3">
          <ArticleStatusBadge status={article.status as ArticleStatus} />
          {article.categories && !Array.isArray(article.categories) && (
            <span className="text-xs text-ink-subtle">
              {article.categories.name}
            </span>
          )}
        </div>
        <h1 className="font-display text-4xl font-medium text-ink mb-4">
          {article.title}
        </h1>
        <p className="text-ink-muted leading-relaxed">{article.description}</p>
      </div>

      <Card className="p-6 mb-6">
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
              Status
            </dt>
            <dd className="text-ink">
              <ArticleStatusBadge status={article.status as ArticleStatus} />
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
              Price
            </dt>
            <dd className="text-ink">
              {Number(article.price_kes) > 0
                ? `KES ${Number(article.price_kes).toFixed(0)}`
                : "Free"}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
              Word count
            </dt>
            <dd className="text-ink">{article.word_count ?? 0}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
              Last updated
            </dt>
            <dd className="text-ink">
              {new Date(article.updated_at).toLocaleDateString("en-KE", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </dd>
          </div>
        </dl>
      </Card>

      <div className="p-4 rounded-md bg-canvas-subtle border border-border">
        <p className="text-sm text-ink-muted">
          <strong className="text-ink">Full article view:</strong> The complete
          article reading interface (with extracted content) comes in Phase 6.
          For now, this page confirms the article record and its current state.
        </p>
      </div>
    </div>
  );
}