import { z } from "zod";

export const reviewFeedbackSchema = z.object({
  feedback: z
    .string()
    .min(20, "Feedback must be at least 20 characters")
    .max(1000, "Feedback must be under 1000 characters"),
});

export const categorySchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be under 50 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .max(50, "Slug must be under 50 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens"
    ),
  description: z.string().max(300, "Description must be under 300 characters").optional(),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const roleChangeSchema = z.object({
  user_id: z.string().uuid(),
  new_role: z.enum(["reader", "writer", "admin"]),
});