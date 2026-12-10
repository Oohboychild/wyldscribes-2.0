import Link from "next/link";
import { requireWriter } from "@/lib/auth/guards";
import { getMyArticles, getWriterStats } from "@/lib/articles/queries";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ArticleCard } from "@/components/articles/ArticleCard";

export const metadata = {
  title: "Writer dashboard",
};

export default async function WriterDashboardPage() {
  const { profile } = await requireWriter();
  const [articles, stats] = await Promise.all([
    getMyArticles(),
    getWriterStats(),
  ]);

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-accent mb-2">
            Writer dashboard
          </p>
          <h1 className="font-display text-4xl font-medium text-ink">
            Welcome, {profile.display_name}.
          </h1>
        </div>
        <Link href="/dashboard/writer/new">
          <Button size="lg">New submission</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Total", value: stats.total },
          { label: "Drafts", value: stats.draft },
          { label: "In review", value: stats.submitted },
          { label: "Published", value: stats.published },
        ].map((item) => (
          <Card key={item.label} className="p-4">
            <p className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
              {item.label}
            </p>
            <p className="font-display text-3xl font-medium text-ink">
              {item.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Articles list */}
      <div>
        <h2 className="font-display text-xl font-medium text-ink mb-4">
          My articles
        </h2>

        {articles.length === 0 ? (
          <Card className="p-12 text-center">
            <h3 className="font-display text-xl font-medium text-ink mb-2">
              No articles yet
            </h3>
            <p className="text-sm text-ink-muted mb-6 max-w-md mx-auto">
              Your submissions will appear here. Start with a draft, add your
              details, and submit when you&apos;re ready for editorial review.
            </p>
            <Link href="/dashboard/writer/new">
              <Button>Create your first draft</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={{
                  id: article.id,
                  title: article.title,
                  description: article.description,
                  status: article.status as any, // cast from string to ArticleStatus
                  price_kes: Number(article.price_kes),
                  word_count: article.word_count ?? 0,
                  updated_at: article.updated_at,
                  categories: Array.isArray(article.categories)
                    ? article.categories[0] ?? null
                    : article.categories,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}