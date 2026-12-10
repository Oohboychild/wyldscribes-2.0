import Link from "next/link";
import { notFound } from "next/navigation";
import { requireWriter } from "@/lib/auth/guards";
import { getArticleById, getActiveCategories } from "@/lib/articles/queries";
import { updateDraftAction } from "@/lib/articles/actions";
import { SubmissionForm } from "@/components/articles/SubmissionForm";
import { ArticleStatusBadge } from "@/components/articles/ArticleStatusBadge";
import { DraftActions } from "@/components/articles/DraftActions";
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
          Update your draft details below. Once your .docx file is uploaded
          (Phase 6), you can submit for editorial review.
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

      <div className="mt-12 pt-8 border-t border-border">
        <DraftActions articleId={article.id} status={article.status} />
      </div>
    </div>
  );
}