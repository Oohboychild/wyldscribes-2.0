import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { getAuthorProfile } from "@/lib/articles/public-queries";
import { ArticlePreviewCard } from "@/components/articles/ArticlePreviewCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getAuthorProfile(id);

  if (!data) {
    return { title: "Author not found" };
  }

  return {
    title: data.profile.display_name,
    description: `Articles by ${data.profile.display_name} on WyldScribes.`,
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getAuthorProfile(id);

  if (!data) notFound();

  const { profile, articles } = data;

  return (
    <section className="py-12 md:py-16">
      <Container>
        {/* Author header */}
        <div className="max-w-3xl mx-auto mb-12 pb-10 border-b border-border">
          <div className="flex items-start gap-6">
            {profile.avatar_url && (
              <div className="w-24 h-24 rounded-full overflow-hidden bg-canvas-subtle shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.avatar_url}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex-1">
              <p className="text-xs uppercase tracking-[0.15em] text-accent font-medium mb-2">
                Writer
              </p>
              <h1 className="font-display text-4xl font-medium text-ink mb-3">
                {profile.display_name}
              </h1>
              {profile.bio && (
                <p className="text-ink-muted leading-relaxed">{profile.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Articles */}
        <div>
          <h2 className="font-display text-2xl font-medium text-ink mb-6">
            Published articles
          </h2>

          {articles.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-ink-muted">
                No published articles yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <ArticlePreviewCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
} 