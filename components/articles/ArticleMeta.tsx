interface ArticleMetaProps {
  author: { id: string; display_name: string } | null;
  publishedAt: string | null;
  wordCount: number;
  readingTimeMinutes: number;
}

export function ArticleMeta({
  author,
  publishedAt,
  wordCount,
  readingTimeMinutes,
}: ArticleMetaProps) {
  const formattedDate = publishedAt
    ? new Date(publishedAt).toLocaleDateString("en-KE", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-ink-subtle">
      {author && <span>By {author.display_name}</span>}
      {formattedDate && (
        <>
          <span>·</span>
          <span>{formattedDate}</span>
        </>
      )}
      <span>·</span>
      <span>{readingTimeMinutes} min read</span>
      <span>·</span>
      <span>{wordCount.toLocaleString()} words</span>
    </div>
  );
}