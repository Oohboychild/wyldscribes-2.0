import { Container } from "@/components/ui/Container";
import { getPublishedArticles, getPublicCategories } from "@/lib/articles/public-queries";
import { ArticlePreviewCard } from "@/components/articles/ArticlePreviewCard";
import { CategoryPill } from "@/components/articles/CategoryPill";
import { SearchBar } from "@/components/articles/SearchBar";

export const metadata = {
  title: "Explore articles",
  description:
    "Discover stories about mental health, emotional well-being, and the human experience.",
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const categorySlug = params.category;
  const searchQuery = params.q;

  const [articles, categories] = await Promise.all([
    getPublishedArticles({ categorySlug, searchQuery }),
    getPublicCategories(),
  ]);

  const activeCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : null;

  return (
    <section className="py-12 md:py-16">
      <Container>
        {/* Header */}
        <div className="mb-10">
          <h1 className="font-display text-4xl md:text-5xl font-medium text-ink mb-3">
            {activeCategory ? activeCategory.name : "Explore articles"}
          </h1>
          <p className="text-ink-muted text-lg max-w-2xl">
            {activeCategory
              ? activeCategory.description ??
                `Stories on ${activeCategory.name.toLowerCase()}.`
              : "Honest, thoughtful writing on mental health, emotional well-being, and what it means to be human."}
          </p>
        </div>

        {/* Search */}
        <div className="mb-8 max-w-2xl">
          <SearchBar />
        </div>

        {/* Category filter */}
        <div className="mb-10 flex flex-wrap gap-2">
          <CategoryPill
            category={{ name: "All", slug: "" }}
            isActive={!categorySlug}
          />
          {categories.map((cat) => (
            <CategoryPill
              key={cat.slug}
              category={{ name: cat.name, slug: cat.slug }}
              isActive={cat.slug === categorySlug}
            />
          ))}
        </div>

        {/* Results */}
        {articles.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="font-display text-2xl font-medium text-ink mb-3">
              {searchQuery
                ? `No articles found for "${searchQuery}"`
                : activeCategory
                ? "No published articles in this category yet"
                : "No articles published yet"}
            </h2>
            <p className="text-ink-muted">
              {searchQuery || activeCategory
                ? "Try a different search or browse all articles."
                : "Check back soon — new stories are added regularly."}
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