import Link from "next/link";
import { Card } from "@/components/ui/Card";

interface ArticlePreviewCardProps {
  article: {
    slug: string;
    title: string;
    description: string;
    cover_image_url: string | null;
    word_count: number;
    reading_time_minutes: number;
    price_kes: number;
    published_at: string | null;
    categories: { id: string; name: string; slug: string } | null;
    profiles: { id: string; display_name: string } | null;
  };
}

export function ArticlePreviewCard({ article }: ArticlePreviewCardProps) {
  return (
    <Link href={`/articles/${article.slug}`} className="block group">
      <Card hoverable className="h-full overflow-hidden flex flex-col">
        {article.cover_image_url && (
          <div className="aspect-[16/9] bg-canvas-subtle overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.cover_image_url}
              alt=""
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col">
          <div className="flex items-center gap-2 mb-2">
            {article.categories && (
              <span className="text-xs uppercase tracking-[0.1em] text-accent font-medium">
                {article.categories.name}
              </span>
            )}
            {article.price_kes > 0 ? (
              <span className="text-xs text-ink-subtle">
                · KES {article.price_kes.toFixed(0)}
              </span>
            ) : (
              <span className="text-xs text-success font-medium">· Free</span>
            )}
          </div>

          <h3 className="font-display text-xl font-medium text-ink mb-2 line-clamp-2 group-hover:text-accent transition-colors">
            {article.title}
          </h3>

          <p className="text-sm text-ink-muted line-clamp-3 mb-4 flex-1">
            {article.description}
          </p>

          <div className="flex items-center justify-between text-xs text-ink-subtle pt-3 border-t border-border">
            <span>{article.profiles?.display_name ?? "Unknown author"}</span>
            <span>{article.reading_time_minutes} min read</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}