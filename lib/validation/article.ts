import { z } from "zod";

export const articleStatusEnum = z.enum([
  "draft",
  "submitted",
  "under_review",
  "revision_requested",
  "approved",
  "published",
  "rejected",
  "archived",
]);

export type ArticleStatus = z.infer<typeof articleStatusEnum>;

// ─────────────────────────────────────────────────────────────
// Create / update draft
// ─────────────────────────────────────────────────────────────
export const draftArticleSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title must be under 200 characters"),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters")
    .max(500, "Description must be under 500 characters"),
  category_id: z.string().uuid("Choose a category"),
  price_kes: z
    .coerce.number("Price must be a number")
    .min(0, "Price cannot be negative")
    .max(10000, "Price cannot exceed 10,000 KES"),
});

export type DraftArticleInput = z.infer<typeof draftArticleSchema>;

// ─────────────────────────────────────────────────────────────
// Submit for review
// ─────────────────────────────────────────────────────────────
export const submitArticleSchema = z.object({
  article_id: z.string().uuid(),
});