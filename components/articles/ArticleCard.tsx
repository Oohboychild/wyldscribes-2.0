import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { ArticleStatusBadge } from "./ArticleStatusBadge";
import type { ArticleStatus } from "@/lib/validation/article";

interface ArticleCardProps {
  article: {
    id: string;
    title: string;
    description: string;
    status: ArticleStatus;
    price_kes: number;
    word_count: number;
    updated_at: string;
    categories: { id: string; name: string; slug: string } | null;
  };
}

export function ArticleCard({ article }: ArticleCardProps) {
  const editUrl =
    article.status === "draft" || article.status === "revision_requested"
      ? `/dashboard/writer/${article.id}/edit`
      : `/dashboard/writer/${article.id}`;

  return (
    <Link href={editUrl}>
      <Card hoverable className="p-5 h-full">
        <div className="flex items-start justify-between gap-3 mb-3">
          <ArticleStatusBadge status={article.status} />
          {article.categories && (
            <span className="text-xs text-ink-subtle">
              {article.categories.name}
            </span>
          )}
        </div>

        <h3 className="font-display text-lg font-medium text-ink mb-1.5 line-clamp-2">
          {article.title}
        </h3>
        <p className="text-sm text-ink-muted line-clamp-2 mb-4">
          {article.description}
        </p>

        <div className="flex items-center justify-between text-xs text-ink-subtle">
          <span>
            {article.price_kes > 0
              ? `KES ${article.price_kes.toFixed(0)}`
              : "Free"}
          </span>
          <span>
            {new Date(article.updated_at).toLocaleDateString("en-KE", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </Card>
    </Link>
  );
}