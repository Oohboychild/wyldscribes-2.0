import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { getPublicCategories } from "@/lib/articles/public-queries";

export const metadata = {
  title: "Browse by category",
  description:
    "Explore WyldScribes articles by topic — anxiety, depression, relationships, trauma, and more.",
};

export const instant = false;

export default async function CategoriesPage() {
  const categories = await getPublicCategories();

  return (
    <section className="py-12 md:py-16">
      <Container>
        <div className="mb-10">
          <h1 className="font-display text-4xl md:text-5xl font-medium text-ink mb-3">
            Browse by category
          </h1>
          <p className="text-ink-muted text-lg max-w-2xl">
            Find stories that meet you where you are. Every category is a
            doorway into a different kind of conversation.
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="font-display text-2xl font-medium text-ink mb-3">
              No categories yet
            </h2>
            <p className="text-ink-muted">
              Categories will appear here once articles are published.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/explore?category=${cat.slug}`}
                className="block"
              >
                <Card hoverable className="p-6 h-full">
                  <h2 className="font-display text-xl font-medium text-ink mb-2">
                    {cat.name}
                  </h2>
                  {cat.description && (
                    <p className="text-sm text-ink-muted mb-3 line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                  <p className="text-xs text-ink-subtle mt-auto">
                    {cat.article_count} article
                    {cat.article_count === 1 ? "" : "s"}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}