import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { getArticleBySlug } from "@/lib/articles/public-queries";
import { createClient } from "@/lib/supabase/server";
import { ArticleMeta } from "@/components/articles/ArticleMeta";
import { ArticlePaywall } from "@/components/articles/ArticlePaywall";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return { title: "Article not found" };
  }

  return {
    title: article.title,
    description: article.description,
    openGraph: {
      title: article.title,
      description: article.description,
      type: "article",
      publishedTime: article.published_at ?? undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isLoggedIn = Boolean(user);

  return (
    <section className="py-12 md:py-16">
      <Container size="narrow">
        <div className="mb-8">
          {article.categories && (
            <Link
              href={`/explore?category=${article.categories.slug}`}
              className="text-sm text-ink-muted hover:text-accent transition-colors uppercase tracking-[0.1em]"
            >
              {article.categories.name}
            </Link>
          )}
        </div>

        <header className="mb-10">
          <h1 className="font-display text-4xl md:text-5xl font-medium text-ink leading-[1.1] mb-4">
            {article.title}
          </h1>
          <p className="text-xl text-ink-muted leading-relaxed mb-6">
            {article.description}
          </p>
          <ArticleMeta
            author={article.profiles}
            publishedAt={article.published_at}
            wordCount={article.word_count}
            readingTimeMinutes={article.reading_time_minutes}
          />
        </header>

        {article.cover_image_url && (
          <div className="mb-10 rounded-[var(--radius-lg)] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.cover_image_url}
              alt=""
              className="w-full h-auto"
            />
          </div>
        )}

        {article.content_html ? (
          <article
            className="prose-reader"
            dangerouslySetInnerHTML={{ __html: article.content_html }}
          />
        ) : (
          <>
            {article.preview_html && (
              <article
                className="prose-reader"
                dangerouslySetInnerHTML={{ __html: article.preview_html }}
              />
            )}
            {article.is_locked && (
              <ArticlePaywall
                articleId={article.id}
                priceKes={article.price_kes}
                isLoggedIn={isLoggedIn}
              />
            )}
          </>
        )}

        {article.profiles && (
          <div className="mt-16 pt-10 border-t border-border">
            <div className="flex items-start gap-4">
              {article.profiles.avatar_url && (
                <div className="w-16 h-16 rounded-full overflow-hidden bg-canvas-subtle shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={article.profiles.avatar_url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1">
                <p className="text-xs uppercase tracking-[0.15em] text-ink-muted mb-1">
                  Written by
                </p>
                <Link
                  href={`/authors/${article.profiles.id}`}
                  className="font-display text-xl font-medium text-ink hover:text-accent transition-colors"
                >
                  {article.profiles.display_name}
                </Link>
                {article.profiles.bio && (
                  <p className="text-sm text-ink-muted mt-2 leading-relaxed">
                    {article.profiles.bio}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}