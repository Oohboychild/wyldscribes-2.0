import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { getPublishedArticles, getPublicCategories } from "@/lib/articles/public-queries";
import { ArticlePreviewCard } from "@/components/articles/ArticlePreviewCard";

export const instant = false;

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [articles, categories] = await Promise.all([
    getPublishedArticles({ categorySlug: slug }),
    getPublicCategories(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <section className="py-12 md:py-16">
      <Container>
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.15em] text-accent font-medium mb-3">
            Category
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-medium text-ink mb-3">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-ink-muted text-lg max-w-2xl">
              {category.description}
            </p>
          )}
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="font-display text-2xl font-medium text-ink mb-3">
              No articles in this category yet
            </h2>
            <p className="text-ink-muted">
              Check back soon or explore other categories.
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-ink-muted mb-6">
              {articles.length} article{articles.length === 1 ? "" : "s"}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <ArticlePreviewCard key={article.id} article={article} />
              ))}
            </div>
          </>
        )}
      </Container>
    </section>
  );
}