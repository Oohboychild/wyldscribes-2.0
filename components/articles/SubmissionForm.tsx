"use client";

import { useActionState, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { draftArticleSchema } from "@/lib/validation/article";
import type { ArticleActionState } from "@/lib/articles/actions";
import type { z } from "zod";

// Use the INPUT type (before coercion) — that's what form fields actually contain
type FormInput = z.input<typeof draftArticleSchema>;

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface SubmissionFormProps {
  categories: Category[];
  action: (
    prevState: ArticleActionState,
    formData: FormData
  ) => Promise<ArticleActionState>;
  defaultValues?: Partial<FormInput>;
  submitLabel: string;
  isEdit?: boolean;
}

export function SubmissionForm({
  categories,
  action,
  defaultValues,
  submitLabel,
  isEdit = false,
}: SubmissionFormProps) {
  const [state, formAction, isPending] = useActionState<ArticleActionState, FormData>(
    action,
    null
  );

  const [fileName, setFileName] = useState<string | null>(null);

  const {
    register,
    formState: { errors },
  } = useForm<FormInput>({
    resolver: zodResolver(draftArticleSchema),
    defaultValues,
    mode: "onSubmit",
  });

  return (
    <form action={formAction} className="space-y-8">
      {/* Title */}
      <div>
        <Label htmlFor="title">Article title</Label>
        <Input
          id="title"
          placeholder="A title that invites readers in"
          {...register("title")}
        />
        {(errors.title || state?.fieldErrors?.title) && (
          <p className="text-sm text-danger mt-1.5">
            {errors.title?.message || state?.fieldErrors?.title}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">Description / abstract</Label>
        <Textarea
          id="description"
          placeholder="A short preview that gives readers a sense of what the article is about..."
          rows={4}
          {...register("description")}
        />
        {(errors.description || state?.fieldErrors?.description) && (
          <p className="text-sm text-danger mt-1.5">
            {errors.description?.message || state?.fieldErrors?.description}
          </p>
        )}
      </div>

      {/* Category */}
      <div>
        <Label htmlFor="category_id">Category</Label>
        <select
          id="category_id"
          className="flex h-11 w-full rounded-[var(--radius-sm)] border border-border bg-canvas px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          {...register("category_id")}
        >
          <option value="">Choose a category...</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {(errors.category_id || state?.fieldErrors?.category_id) && (
          <p className="text-sm text-danger mt-1.5">
            {errors.category_id?.message || state?.fieldErrors?.category_id}
          </p>
        )}
      </div>

      {/* Price */}
      <div>
        <Label htmlFor="price_kes">Price (KES)</Label>
        <Input
          id="price_kes"
          type="number"
          step="1"
          min="0"
          placeholder="0 for free"
          {...register("price_kes")}
        />
        <p className="text-xs text-ink-subtle mt-1.5">
          Set to 0 to make this article free. Readers will pay this once to
          access the full content.
        </p>
        {(errors.price_kes || state?.fieldErrors?.price_kes) && (
          <p className="text-sm text-danger mt-1.5">
            {errors.price_kes?.message || state?.fieldErrors?.price_kes}
          </p>
        )}
      </div>

      {/* File upload (placeholder — Phase 6 will make this real) */}
      <div>
        <Label htmlFor="docx_file">Article document (.docx)</Label>
        <div className="rounded-[var(--radius-sm)] border-2 border-dashed border-border bg-canvas-subtle/30 p-6 text-center">
          <input
            id="docx_file"
            type="file"
            accept=".docx"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setFileName(file ? file.name : null);
            }}
          />
          <label
            htmlFor="docx_file"
            className="cursor-pointer inline-flex flex-col items-center gap-2"
          >
            <span className="text-sm font-medium text-accent">
              {fileName ? "Change file" : "Choose a .docx file"}
            </span>
            {fileName && (
              <span className="text-sm text-ink-muted">{fileName}</span>
            )}
          </label>
          <p className="text-xs text-ink-subtle mt-3">
            Max 4MB. File is stored privately and processed by our team.
          </p>
        </div>
        <div className="mt-3 p-3 rounded-md bg-warning/5 border border-warning/20">
          <p className="text-xs text-warning">
            <strong>Note:</strong> File upload is enabled in Phase 6. For now,
            saving your draft won&apos;t upload the file — you can save details
            and come back to complete it.
          </p>
        </div>
      </div>

      {/* Form-level error */}
      {state?.error && (
        <div className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2">
          <p className="text-sm text-danger">{state.error}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "Saving..." : submitLabel}
        </Button>
        <Link href="/dashboard/writer">
          <Button type="button" size="lg" variant="secondary">
            Cancel
          </Button>
        </Link>
      </div>

      {state?.success && (
        <p className="text-sm text-success">
          {isEdit ? "Draft saved." : "Draft created."}
        </p>
      )}
    </form>
  );
}