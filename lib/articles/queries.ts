import { createClient } from "@/lib/supabase/server";

export async function getMyArticles() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("articles")
    .select(
      `
      id,
      title,
      slug,
      description,
      status,
      price_kes,
      word_count,
      created_at,
      updated_at,
      published_at,
      categories (id, name, slug)
    `
    )
    .eq("author_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("getMyArticles error:", error);
    return [];
  }

  return data;
}

export async function getArticleById(articleId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("articles")
    .select(
      `
      *,
      categories (id, name, slug)
    `
    )
    .eq("id", articleId)
    .eq("author_id", user.id)
    .single();

  if (error) return null;
  return data;
}

export async function getActiveCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) return [];
  return data;
}

export async function getWriterStats() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { total: 0, draft: 0, submitted: 0, published: 0 };
  }

  const { data } = await supabase
    .from("articles")
    .select("status")
    .eq("author_id", user.id);

  const stats = { total: 0, draft: 0, submitted: 0, published: 0 };
  if (!data) return stats;

  stats.total = data.length;
  for (const row of data) {
    if (row.status === "draft") stats.draft++;
    else if (row.status === "submitted" || row.status === "under_review") stats.submitted++;
    else if (row.status === "published") stats.published++;
  }

  return stats;
}