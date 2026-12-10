import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireWriter } from "@/lib/auth/guards";
import { getArticleById } from "@/lib/articles/queries";
import { Button } from "@/components/ui/Button";
import { ArticleStatusBadge } from "@/components/articles/ArticleStatusBadge";
import type { ArticleStatus } from "@/lib/validation/article";

export const metadata = {
  title: "Article preview",
};

export default async function PreviewArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireWriter();
  const { id } = await params;
  const article = await getArticleById(id);

  if (!article) notFound();

  if (!article.content_html) {
    redirect(`/dashboard/writer/${article.id}/edit`);
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <Link
          href={`/dashboard/writer/${article.id}/edit`}
          className="text-sm text-ink-muted hover:text-ink transition-colors"
        >
          ← Back to edit
        </Link>
      </div>

      <div className="mb-8 p-4 rounded-md bg-canvas-subtle border border-border">
        <p className="text-sm text-ink-muted">
          <strong className="text-ink">Preview mode.</strong> This is exactly how
          readers will see your article once published. The full article is
          only visible to readers who purchase access (unless you set it free).
        </p>
      </div>

      <header className="mb-10 pb-8 border-b border-border">
        <div className="flex items-center gap-3 mb-4">
          <ArticleStatusBadge status={article.status as ArticleStatus} />
          {article.categories && !Array.isArray(article.categories) && (
            <span className="text-xs uppercase tracking-[0.15em] text-ink-muted">
              {article.categories.name}
            </span>
          )}
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-medium text-ink leading-[1.1] mb-4">
          {article.title}
        </h1>
        <p className="text-lg text-ink-muted leading-relaxed mb-6">
          {article.description}
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-ink-subtle">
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

      <article
        className="prose-reader"
        dangerouslySetInnerHTML={{ __html: article.content_html }}
      />

      <div className="mt-12 pt-8 border-t border-border">
        <Link href={`/dashboard/writer/${article.id}/edit`}>
          <Button variant="secondary" size="md">
            ← Back to edit
          </Button>
        </Link>
      </div>
    </div>
  );
}
