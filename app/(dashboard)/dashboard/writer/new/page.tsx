import Link from "next/link";
import { requireWriter } from "@/lib/auth/guards";
import { getActiveCategories } from "@/lib/articles/queries";
import { createDraftAction } from "@/lib/articles/actions";
import { SubmissionForm } from "@/components/articles/SubmissionForm";

export const metadata = {
  title: "New submission",
};

export default async function NewArticlePage() {
  await requireWriter();
  const categories = await getActiveCategories();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <Link
          href="/dashboard/writer"
          className="text-sm text-ink-muted hover:text-ink transition-colors"
        >
          ← Back to dashboard
        </Link>
        <h1 className="font-display text-3xl font-medium text-ink mt-4 mb-2">
          New submission
        </h1>
        <p className="text-ink-muted">
          Save your details as a draft. You can add the .docx file and submit
          for review when you&apos;re ready.
        </p>
      </div>

      <SubmissionForm
        categories={categories}
        action={createDraftAction}
        submitLabel="Save draft"
        defaultValues={{ price_kes: 0 as unknown as string }}
      />
    </div>
  );
}