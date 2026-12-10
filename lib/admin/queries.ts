import { createClient } from "@/lib/supabase/server";

export async function getAdminStats() {
  const supabase = await createClient();

  const [articles, users, categories] = await Promise.all([
    supabase.from("articles").select("status"),
    supabase.from("profiles").select("role"),
    supabase.from("categories").select("is_active"),
  ]);

  const articleCounts = {
    total: 0,
    draft: 0,
    submitted: 0,
    under_review: 0,
    approved: 0,
    published: 0,
    rejected: 0,
    revision_requested: 0,
    archived: 0,
  };

  for (const a of articles.data ?? []) {
    articleCounts.total++;
    if (a.status in articleCounts) {
      articleCounts[a.status as keyof typeof articleCounts]++;
    }
  }

  const userCounts = { total: 0, reader: 0, writer: 0, admin: 0 };
  for (const u of users.data ?? []) {
    userCounts.total++;
    if (u.role in userCounts) {
      userCounts[u.role as keyof typeof userCounts]++;
    }
  }

  const categoryCounts = {
    total: categories.data?.length ?? 0,
    active: categories.data?.filter((c) => c.is_active).length ?? 0,
  };

  return { articles: articleCounts, users: userCounts, categories: categoryCounts };
}

export async function getSubmissionQueue() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .select(
      `
      id, title, description, status, word_count, price_kes,
      ai_review_status, ai_review_score, ai_review_flags,
      created_at, updated_at,
      categories (id, name, slug),
      profiles!articles_author_id_fkey (id, display_name, role)
    `
    )
    .in("status", ["submitted", "under_review"])
    .order("ai_review_status", { ascending: true }) // flagged first
    .order("created_at", { ascending: true });

  if (error) {
    console.error("getSubmissionQueue error:", error);
    return [];
  }
  return data;
}

export async function getArticleForReview(articleId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .select(
      `
      *,
      categories (id, name, slug),
      profiles!articles_author_id_fkey (id, display_name, role, bio),
      article_submissions (
        id, action, feedback, created_at, reviewed_by, admin_override
      )
    `
    )
    .eq("id", articleId)
    .single();

  if (error) return null;
  return data;
}

export async function getAllArticles() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("articles")
    .select(
      `
      id, title, status, word_count, price_kes, published_at, updated_at,
      ai_review_status,
      categories (id, name, slug),
      profiles!articles_author_id_fkey (id, display_name)
    `
    )
    .order("updated_at", { ascending: false });

  return data ?? [];
}

export async function getAllCategories() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getAllUsers() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, role, is_verified_professional, created_at")
    .order("created_at", { ascending: false });
  return data ?? [];
}