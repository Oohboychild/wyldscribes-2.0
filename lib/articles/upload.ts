"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireWriter } from "@/lib/auth/guards";
import { validateDocxFile } from "@/lib/docx/validator";
import { processDocx } from "@/lib/docx/processor";

export type UploadResult =
  | { success: true; wordCount: number; readingTimeMinutes: number }
  | { success: false; error: string };

export async function uploadDocxAction(
  articleId: string,
  formData: FormData
): Promise<UploadResult> {
  const { user } = await requireWriter();

  // 1. Extract the file from FormData
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { success: false, error: "No file provided" };
  }

  // 2. Validate the file (extension, size, magic bytes)
  const validation = await validateDocxFile(file);
  if (!validation.valid) {
    return { success: false, error: validation.error ?? "Invalid file" };
  }

  const supabase = await createClient();

  // 3. Verify the article belongs to this writer and is in an editable state
  const { data: article, error: fetchError } = await supabase
    .from("articles")
    .select("id, status, author_id")
    .eq("id", articleId)
    .eq("author_id", user.id)
    .single();

  if (fetchError || !article) {
    return { success: false, error: "Article not found" };
  }

  if (article.status !== "draft" && article.status !== "revision_requested") {
    return {
      success: false,
      error: `Cannot upload to an article with status "${article.status}"`,
    };
  }

  // 4. Read the file into a buffer for both storage and processing
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // 5. Process the .docx BEFORE uploading — if extraction fails, we don't
  //    waste storage space on a broken file.
  let processed;
  try {
    processed = await processDocx(buffer);
  } catch (err) {
    console.error("Docx processing error:", err);
    return {
      success: false,
      error:
        "Could not read the .docx file. Make sure it's a valid Word document.",
    };
  }

  if (processed.wordCount < 50) {
    return {
      success: false,
      error: `Article is too short (${processed.wordCount} words). Minimum is 50 words.`,
    };
  }

  // 6. Sanitize the filename for storage
  const safeFileName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, "-")
    .slice(0, 60);

  const storagePath = `articles/${articleId}/${safeFileName}`;

  // 7. Upload to private bucket. `upsert: true` lets writers re-upload.
  const { error: uploadError } = await supabase.storage
    .from("article-docs")
    .upload(storagePath, buffer, {
      contentType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      upsert: true,
    });

  if (uploadError) {
    console.error("Storage upload error:", uploadError);
    return {
      success: false,
      error: `Could not store file: ${uploadError.message}`,
    };
  }

  // 8. Update the article with extracted content and metadata
  const { error: updateError } = await supabase
    .from("articles")
    .update({
      docx_storage_path: storagePath,
      content_html: processed.contentHtml,
      preview_html: processed.previewHtml,
      word_count: processed.wordCount,
      reading_time_minutes: processed.readingTimeMinutes,
    })
    .eq("id", articleId)
    .eq("author_id", user.id);

  if (updateError) {
    console.error("Article update error:", updateError);
    return {
      success: false,
      error: `Could not save extracted content: ${updateError.message}`,
    };
  }

  revalidatePath(`/dashboard/writer/${articleId}/edit`);
  revalidatePath(`/dashboard/writer/${articleId}/preview`);
  revalidatePath(`/dashboard/writer/${articleId}`);

  return {
    success: true,
    wordCount: processed.wordCount,
    readingTimeMinutes: processed.readingTimeMinutes,
  };
}