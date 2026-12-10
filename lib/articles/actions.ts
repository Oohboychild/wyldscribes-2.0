"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireWriter } from "@/lib/auth/guards";
import { draftArticleSchema } from "@/lib/validation/article";

export type ArticleActionState = {
  error?: string;
  success?: boolean;
  fieldErrors?: Record<string, string>;
} | null;

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// ─────────────────────────────────────────────────────────────
// Create a new draft
// ─────────────────────────────────────────────────────────────
export async function createDraftAction(
  _prevState: ArticleActionState,
  formData: FormData
): Promise<ArticleActionState> {
  const { user } = await requireWriter();

  const raw = {
    title: formData.get("title"),
    description: formData.get("description"),
    category_id: formData.get("category_id"),
    price_kes: formData.get("price_kes") ?? "0",
  };

  const parsed = draftArticleSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]?.toString() ?? "form";
      if (!fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { error: "Please fix the errors below", fieldErrors };
  }

  const supabase = await createClient();

  const baseSlug = generateSlug(parsed.data.title);
  const uniqueSlug = `${baseSlug}-${crypto.randomUUID().slice(0, 5)}`;

  const { data, error } = await supabase
    .from("articles")
    .insert({
      author_id: user.id,
      title: parsed.data.title,
      slug: uniqueSlug,
      description: parsed.data.description,
      category_id: parsed.data.category_id,
      price_kes: parsed.data.price_kes,
      status: "draft",
    })
    .select("id")
    .single();

  if (error) {
    return { error: `Could not save draft: ${error.message}` };
  }

  revalidatePath("/dashboard/writer");
  redirect(`/dashboard/writer/${data.id}/edit`);
}

// ─────────────────────────────────────────────────────────────
// Update an existing draft
// ─────────────────────────────────────────────────────────────
export async function updateDraftAction(
  articleId: string,
  _prevState: ArticleActionState,
  formData: FormData
): Promise<ArticleActionState> {
  const { user } = await requireWriter();

  const raw = {
    title: formData.get("title"),
    description: formData.get("description"),
    category_id: formData.get("category_id"),
    price_kes: formData.get("price_kes") ?? "0",
  };

  const parsed = draftArticleSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]?.toString() ?? "form";
      if (!fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { error: "Please fix the errors below", fieldErrors };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("articles")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      category_id: parsed.data.category_id,
      price_kes: parsed.data.price_kes,
    })
    .eq("id", articleId)
    .eq("author_id", user.id)
    .in("status", ["draft", "revision_requested"]);

  if (error) {
    return { error: `Could not update draft: ${error.message}` };
  }

  revalidatePath("/dashboard/writer");
  revalidatePath(`/dashboard/writer/${articleId}`);
  return { success: true };
}

// ─────────────────────────────────────────────────────────────
// Submit draft for editorial review
// ─────────────────────────────────────────────────────────────
export async function submitArticleAction(
  articleId: string
): Promise<ArticleActionState> {
  const { user } = await requireWriter();
  const supabase = await createClient();

  // Verify the article belongs to this writer and is in a submittable state
  const { data: article, error: fetchError } = await supabase
    .from("articles")
    .select("id, status, content_html")
    .eq("id", articleId)
    .eq("author_id", user.id)
    .single();

  if (fetchError || !article) {
    return { error: "Article not found" };
  }

  if (article.status !== "draft" && article.status !== "revision_requested") {
    return { error: `Cannot submit an article with status "${article.status}"` };
  }

  if (!article.content_html) {
    return {
      error:
        "Article content is missing. Please upload your .docx file first (available in Phase 6).",
    };
  }

  // Update status and log the submission
  const { error: updateError } = await supabase
    .from("articles")
    .update({
      status: "submitted",
    })
    .eq("id", articleId)
    .eq("author_id", user.id);

  if (updateError) {
    return { error: `Could not submit: ${updateError.message}` };
  }

  await supabase.from("article_submissions").insert({
    article_id: articleId,
    submitted_by: user.id,
    action: "submitted",
  });

  revalidatePath("/dashboard/writer");
  revalidatePath(`/dashboard/writer/${articleId}`);

  return { success: true };
}

// ─────────────────────────────────────────────────────────────
// Delete a draft
// ─────────────────────────────────────────────────────────────
export async function deleteDraftAction(
  articleId: string
): Promise<ArticleActionState> {
  const { user } = await requireWriter();
  const supabase = await createClient();

  const { error } = await supabase
    .from("articles")
    .delete()
    .eq("id", articleId)
    .eq("author_id", user.id)
    .eq("status", "draft");

  if (error) {
    return { error: `Could not delete: ${error.message}` };
  }

  revalidatePath("/dashboard/writer");
  // Redirect happens server-side, avoiding client-side timing issues
  redirect("/dashboard/writer");
}