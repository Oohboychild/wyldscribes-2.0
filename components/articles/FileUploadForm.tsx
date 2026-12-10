"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { uploadDocxAction } from "@/lib/articles/upload";

interface FileUploadFormProps {
  articleId: string;
  existingFileName?: string | null;
  existingWordCount?: number;
}

export function FileUploadForm({
  articleId,
  existingFileName,
  existingWordCount,
}: FileUploadFormProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(
    existingFileName ?? null
  );

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setFileName(file ? file.name : null);
    setError(null);
    setSuccess(null);
  }

  function handleUpload() {
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a file first");
      return;
    }

    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const formData = new FormData();
      formData.append("file", file);

      const result = await uploadDocxAction(articleId, formData);

      if (result.success) {
        setSuccess(
          `Uploaded. ${result.wordCount} words, ${result.readingTimeMinutes} min read.`
        );
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div>
      <Label htmlFor={`docx-${articleId}`}>Article document (.docx)</Label>

      <div className="rounded-[var(--radius-sm)] border-2 border-dashed border-border bg-canvas-subtle/30 p-6 text-center">
        <input
          ref={inputRef}
          id={`docx-${articleId}`}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={handleFileChange}
          disabled={isPending}
        />
        <label
          htmlFor={`docx-${articleId}`}
          className="cursor-pointer inline-flex flex-col items-center gap-2"
        >
          <span className="text-sm font-medium text-accent">
            {fileName ? "Choose a different file" : "Choose a .docx file"}
          </span>
          {fileName && (
            <span className="text-sm text-ink-muted break-all">{fileName}</span>
          )}
          {existingWordCount !== undefined && existingWordCount > 0 && !fileName && (
            <span className="text-xs text-ink-subtle">
              Current: {existingWordCount} words
            </span>
          )}
        </label>
        <p className="text-xs text-ink-subtle mt-3">
          Max 4MB. Must be a .docx file. Stored privately.
        </p>
      </div>

      {error && (
        <div className="mt-3 rounded-md border border-danger/30 bg-danger/5 px-3 py-2">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      {success && (
        <div className="mt-3 rounded-md border border-success/30 bg-success/5 px-3 py-2">
          <p className="text-sm text-success">{success}</p>
        </div>
      )}

      <div className="mt-3 flex items-center gap-3">
        <Button onClick={handleUpload} disabled={isPending} size="md">
          {isPending
            ? "Uploading & processing..."
            : existingFileName
            ? "Replace file"
            : "Upload & process"}
        </Button>
        {existingFileName && (
          <span className="text-xs text-ink-muted">File already uploaded</span>
        )}
      </div>
    </div>
  );
}