"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/guards";
import {
  reviewFeedbackSchema,
  categorySchema,
  roleChangeSchema,
} from "@/lib/validation/admin";

export type AdminActionState = {
  error?: string;
  success?: boolean;
  fieldErrors?: Record<string, string>;
} | null;

// ─────────────────────────────────────────────────────────────
// MODERATION ACTIONS
// ─────────────────────────────────────────────────────────────

export async function approveArticleAction(
  articleId: string,
  _formData: FormData
): Promise<AdminActionState> {
  const { user: admin } = await requireAdmin();
  const supabase = await createClient();

  const { data: article } = await supabase
    .from("articles")
    .select("id, status, author_id")
    .eq("id", articleId)
    .single();

  if (!article) return { error: "Article not found" };
  if (article.status !== "submitted" && article.status !== "under_review") {
    return { error: `Cannot approve article with status "${article.status}"` };
  }

  const { error } = await supabase
    .from("articles")
    .update({ status: "approved" })
    .eq("id", articleId);

  if (error) return { error: error.message };

  await supabase.from("article_submissions").insert({
    article_id: articleId,
    submitted_by: article.author_id,
    reviewed_by: admin.id,
    action: "approved",
  });

  revalidatePath("/admin");
  revalidatePath("/admin/submissions");
  revalidatePath(`/admin/submissions/${articleId}`);
  return { success: true };
}

export async function rejectArticleAction(
  articleId: string,
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { user: admin } = await requireAdmin();
  const raw = { feedback: formData.get("feedback") };
  const parsed = reviewFeedbackSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "Please fix the errors below",
      fieldErrors: { feedback: parsed.error.issues[0].message },
    };
  }

  const supabase = await createClient();
  const { data: article } = await supabase
    .from("articles")
    .select("id, status, author_id")
    .eq("id", articleId)
    .single();

  if (!article) return { error: "Article not found" };
  if (article.status !== "submitted" && article.status !== "under_review") {
    return { error: `Cannot reject article with status "${article.status}"` };
  }

  const { error } = await supabase
    .from("articles")
    .update({ status: "rejected" })
    .eq("id", articleId);

  if (error) return { error: error.message };

  await supabase.from("article_submissions").insert({
    article_id: articleId,
    submitted_by: article.author_id,
    reviewed_by: admin.id,
    action: "rejected",
    feedback: parsed.data.feedback,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/submissions");
  revalidatePath(`/admin/submissions/${articleId}`);
  return { success: true };
}

export async function requestRevisionAction(
  articleId: string,
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { user: admin } = await requireAdmin();
  const raw = { feedback: formData.get("feedback") };
  const parsed = reviewFeedbackSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "Please fix the errors below",
      fieldErrors: { feedback: parsed.error.issues[0].message },
    };
  }

  const supabase = await createClient();
  const { data: article } = await supabase
    .from("articles")
    .select("id, status, author_id")
    .eq("id", articleId)
    .single();

  if (!article) return { error: "Article not found" };
  if (article.status !== "submitted" && article.status !== "under_review") {
    return { error: `Cannot request revision with status "${article.status}"` };
  }

  const { error } = await supabase
    .from("articles")
    .update({ status: "revision_requested" })
    .eq("id", articleId);

  if (error) return { error: error.message };

  await supabase.from("article_submissions").insert({
    article_id: articleId,
    submitted_by: article.author_id,
    reviewed_by: admin.id,
    action: "revision_requested",
    feedback: parsed.data.feedback,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/submissions");
  revalidatePath(`/admin/submissions/${articleId}`);
  return { success: true };
}

export async function publishArticleAction(
  articleId: string
): Promise<AdminActionState> {
  const { user: admin } = await requireAdmin();
  const supabase = await createClient();

  const { data: article } = await supabase
    .from("articles")
    .select("id, status, author_id")
    .eq("id", articleId)
    .single();

  if (!article) return { error: "Article not found" };
  if (article.status !== "approved") {
    return { error: "Only approved articles can be published" };
  }

  const { error } = await supabase
    .from("articles")
    .update({ status: "published" })
    .eq("id", articleId);

  if (error) return { error: error.message };

  await supabase.from("article_submissions").insert({
    article_id: articleId,
    submitted_by: article.author_id,
    reviewed_by: admin.id,
    action: "published",
  });

  revalidatePath("/admin");
  revalidatePath("/admin/submissions");
  revalidatePath(`/admin/submissions/${articleId}`);
  return { success: true };
}

export async function unpublishArticleAction(
  articleId: string
): Promise<AdminActionState> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("articles")
    .update({ status: "archived" })
    .eq("id", articleId)
    .eq("status", "published");

  if (error) return { error: error.message };

  revalidatePath("/admin");
  revalidatePath("/admin/articles");
  return { success: true };
}

// ─────────────────────────────────────────────────────────────
// CATEGORY MANAGEMENT
// ─────────────────────────────────────────────────────────────

export async function createCategoryAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();
  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    sort_order: formData.get("sort_order") ?? "0",
    is_active: formData.get("is_active") === "true",
  };

  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]?.toString() ?? "form";
      fieldErrors[field] = issue.message;
    }
    return { error: "Please fix the errors below", fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert(parsed.data);

  if (error) return { error: error.message };

  revalidatePath("/admin/categories");
  return { success: true };
}

export async function updateCategoryAction(
  categoryId: string,
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();
  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    sort_order: formData.get("sort_order") ?? "0",
    is_active: formData.get("is_active") === "true",
  };

  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]?.toString() ?? "form";
      fieldErrors[field] = issue.message;
    }
    return { error: "Please fix the errors below", fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update(parsed.data)
    .eq("id", categoryId);

  if (error) return { error: error.message };

  revalidatePath("/admin/categories");
  return { success: true };
}

export async function toggleCategoryActiveAction(
  categoryId: string,
  isActive: boolean
): Promise<AdminActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({ is_active: isActive })
    .eq("id", categoryId);

  if (error) return { error: error.message };

  revalidatePath("/admin/categories");
  return { success: true };
}

// ─────────────────────────────────────────────────────────────
// USER MANAGEMENT
// ─────────────────────────────────────────────────────────────

export async function changeUserRoleAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { user: admin } = await requireAdmin();
  const raw = {
    user_id: formData.get("user_id"),
    new_role: formData.get("new_role"),
  };

  const parsed = roleChangeSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  if (parsed.data.user_id === admin.id) {
    return { error: "You cannot change your own role" };
  }

  const supabase = await createClient();

  // Check if we're trying to demote the last admin
  if (parsed.data.new_role !== "admin") {
    const { data: targetProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", parsed.data.user_id)
      .single();

    if (targetProfile?.role === "admin") {
      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "admin");

      if ((count ?? 0) <= 1) {
        return { error: "Cannot demote the last remaining admin" };
      }
    }
  }

  // Perform the update
  const { data, error } = await supabase
    .from("profiles")
    .update({ role: parsed.data.new_role })
    .eq("id", parsed.data.user_id)
    .select("id, role")
    .single();

  if (error) {
    console.error("Role change error:", error);
    return { error: `Database error: ${error.message}` };
  }

  if (!data) {
    return { error: "Update failed: no rows returned" };
  }

  revalidatePath("/admin/users");
  return { success: true };
}