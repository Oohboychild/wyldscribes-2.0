import { createClient } from "@/lib/supabase/server";

export type PublicArticle = {
  id: string;
  title: string;
  slug: string;
  description: string;
  preview_html: string | null;
  content_html: string | null;
  cover_image_url: string | null;
  word_count: number;
  reading_time_minutes: number;
  price_kes: number;
  published_at: string | null;
  categories: { id: string; name: string; slug: string } | null;
  profiles: {
    id: string;
    display_name: string;
    bio: string | null;
    avatar_url: string | null;
  } | null;
  is_locked: boolean;
};

export async function getPublishedArticles(
  options: {
    categorySlug?: string;
    searchQuery?: string;
    limit?: number;
  } = {}
): Promise<PublicArticle[]> {
  const { categorySlug, searchQuery, limit = 50 } = options;
  const supabase = await createClient();

  let query = supabase
    .from("articles")
    .select(
      `
      id, title, slug, description, preview_html, cover_image_url,
      word_count, reading_time_minutes, price_kes, published_at,
      categories!inner (id, name, slug),
      profiles!articles_author_id_fkey (id, display_name, bio, avatar_url)
    `
    )
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(limit);

  if (categorySlug) {
    query = query.eq("categories.slug", categorySlug);
  }

  if (searchQuery && searchQuery.trim().length > 0) {
    const term = `%${searchQuery.trim()}%`;
    query = query.or(`title.ilike.${term},description.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) {
    console.error("getPublishedArticles error:", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    preview_html: row.preview_html,
    content_html: null,
    cover_image_url: row.cover_image_url,
    word_count: row.word_count,
    reading_time_minutes: row.reading_time_minutes,
    price_kes: Number(row.price_kes),
    published_at: row.published_at,
    categories: Array.isArray(row.categories)
      ? row.categories[0] ?? null
      : row.categories,
    profiles: Array.isArray(row.profiles)
      ? row.profiles[0] ?? null
      : row.profiles,
    is_locked: Number(row.price_kes) > 0,
  }));
}

export async function getArticleBySlug(
  slug: string
): Promise<PublicArticle | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(
      `
      id, title, slug, description, preview_html, content_html, cover_image_url,
      word_count, reading_time_minutes, price_kes, published_at, author_id,
      categories (id, name, slug),
      profiles!articles_author_id_fkey (id, display_name, bio, avatar_url)
    `
    )
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error || !data) return null;

  const isPremium = Number(data.price_kes) > 0;
  let entitled = !isPremium;

  if (isPremium) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: purchase } = await supabase
        .from("article_purchases")
        .select("id")
        .eq("article_id", data.id)
        .eq("user_id", user.id)
        .maybeSingle();
      entitled = Boolean(purchase);
    }
  }

  return {
    id: data.id,
    title: data.title,
    slug: data.slug,
    description: data.description,
    preview_html: data.preview_html,
    content_html: entitled ? data.content_html : null,
    cover_image_url: data.cover_image_url,
    word_count: data.word_count,
    reading_time_minutes: data.reading_time_minutes,
    price_kes: Number(data.price_kes),
    published_at: data.published_at,
    categories: Array.isArray(data.categories)
      ? data.categories[0] ?? null
      : data.categories,
    profiles: Array.isArray(data.profiles)
      ? data.profiles[0] ?? null
      : data.profiles,
    is_locked: isPremium && !entitled,
  };
}

export async function getPublicCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select(
      `
      id, name, slug, description, sort_order,
      articles!inner (id, status)
    `
    )
    .eq("is_active", true)
    .eq("articles.status", "published")
    .order("sort_order", { ascending: true });

  if (error) return [];
  return (data ?? []).map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    article_count: Array.isArray(cat.articles) ? cat.articles.length : 0,
  }));
}

export async function getAuthorProfile(authorId: string) {
  const supabase = await createClient();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, display_name, bio, avatar_url, created_at")
    .eq("id", authorId)
    .single();

  if (profileError || !profile) return null;

  const { data: articles } = await supabase
    .from("articles")
    .select(
      `
      id, title, slug, description, preview_html, cover_image_url,
      word_count, reading_time_minutes, price_kes, published_at,
      categories (id, name, slug)
    `
    )
    .eq("author_id", authorId)
    .eq("status", "published")
    .order("published_at", { ascending: false });

  return {
    profile,
    articles: (articles ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      description: row.description,
      preview_html: row.preview_html,
      content_html: null,
      cover_image_url: row.cover_image_url,
      word_count: row.word_count,
      reading_time_minutes: row.reading_time_minutes,
      price_kes: Number(row.price_kes),
      published_at: row.published_at,
      categories: Array.isArray(row.categories)
        ? row.categories[0] ?? null
        : row.categories,
      profiles: null,
      is_locked: Number(row.price_kes) > 0,
    })),
  };
}