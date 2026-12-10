import Link from "next/link";
import { notFound } from "next/navigation";
import { requireWriter } from "@/lib/auth/guards";
import { getArticleById, getActiveCategories } from "@/lib/articles/queries";
import { updateDraftAction } from "@/lib/articles/actions";
import { SubmissionForm } from "@/components/articles/SubmissionForm";
import { FileUploadForm } from "@/components/articles/FileUploadForm";
import { DraftActions } from "@/components/articles/DraftActions";
import { ArticleStatusBadge } from "@/components/articles/ArticleStatusBadge";
import { Button } from "@/components/ui/Button";
import type { ArticleStatus } from "@/lib/validation/article";

export const metadata = {
  title: "Edit draft",
};

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireWriter();
  const { id } = await params;

  const [article, categories] = await Promise.all([
    getArticleById(id),
    getActiveCategories(),
  ]);

  if (!article) notFound();

  const boundAction = updateDraftAction.bind(null, article.id);
  const hasContent = Boolean(article.content_html);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <Link
          href="/dashboard/writer"
          className="text-sm text-ink-muted hover:text-ink transition-colors"
        >
          ← Back to dashboard
        </Link>
        <div className="flex items-center gap-3 mt-4 mb-2">
          <h1 className="font-display text-3xl font-medium text-ink">
            Edit article
          </h1>
          <ArticleStatusBadge status={article.status as ArticleStatus} />
        </div>
        <p className="text-ink-muted">
          Update your details below, then upload your .docx file. Once
          content is uploaded, you can preview and submit for review.
        </p>
      </div>

      <SubmissionForm
        categories={categories}
        action={boundAction}
        submitLabel="Save changes"
        defaultValues={{
          title: article.title,
          description: article.description,
          category_id: article.category_id,
          price_kes: Number(article.price_kes) as unknown as string,
        }}
        isEdit
      />

      {/* File upload section */}
      <div className="mt-10 pt-8 border-t border-border">
        <FileUploadForm
          articleId={article.id}
          existingFileName={
            article.docx_storage_path
              ? article.docx_storage_path.split("/").pop() ?? null
              : null
          }
          existingWordCount={article.word_count ?? 0}
        />

        {hasContent && (
          <div className="mt-6 flex items-center gap-3">
            <Link href={`/dashboard/writer/${article.id}/preview`}>
              <Button variant="secondary" size="md">
                Preview article →
              </Button>
            </Link>
            <span className="text-xs text-ink-muted">
              See how readers will see your article
            </span>
          </div>
        )}
      </div>

      {/* Draft actions (submit, delete) */}
      <div className="mt-10 pt-8 border-t border-border">
        <DraftActions articleId={article.id} status={article.status} />
      </div>
    </div>
  );
}