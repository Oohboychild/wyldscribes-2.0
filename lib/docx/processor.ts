import mammoth from "mammoth";
import sanitizeHtml from "sanitize-html";

export interface ProcessedDocx {
  contentHtml: string;
  previewHtml: string;
  wordCount: number;
  readingTimeMinutes: number;
}

/**
 * Allowlist for HTML tags from .docx extraction.
 * Any tag not listed here is stripped by sanitize-html.
 */
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "br", "hr",
    "strong", "em", "u", "s", "blockquote",
    "ul", "ol", "li",
    "a",
    "table", "thead", "tbody", "tfoot", "tr", "th", "td",
    "code", "pre",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  // Force external links to open in a new tab with no referrer leak
  transformTags: {
    a: (tagName, attribs) => {
      const isInternal = attribs.href?.startsWith("/");
      return {
        tagName,
        attribs: {
          ...attribs,
          ...(isInternal
            ? {}
            : { target: "_blank", rel: "noopener noreferrer" }),
        },
      };
    },
  },
  // Only allow safe protocols for links
  allowedSchemes: ["http", "https", "mailto"],
  // Drop content of these tags entirely (not just the tags themselves)
  nonTextTags: ["style", "script", "textarea", "option", "noscript"],
};

/**
 * Extract HTML from a .docx file, sanitize it, and compute stats.
 */
export async function processDocx(buffer: Buffer): Promise<ProcessedDocx> {
  // 1. Extract HTML from .docx
  const result = await mammoth.convertToHtml({ buffer });

  // 2. Sanitize the extracted HTML
  const cleanHtml = sanitizeHtml(result.value, SANITIZE_OPTIONS);

  // 3. Compute word count from the plain text (strip HTML tags)
  const plainText = cleanHtml
    .replace(/<[^>]*>/g, " ")
    .replace(/&[^;]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  // 4. Reading time: 200 words per minute (standard)
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  // 5. Generate preview: first 2-3 paragraphs
  const previewHtml = extractPreview(cleanHtml, 3);

  return {
    contentHtml: cleanHtml,
    previewHtml,
    wordCount,
    readingTimeMinutes,
  };
}

/**
 * Extract the first N paragraphs (or paragraph-like elements) for preview.
 */
function extractPreview(html: string, maxParagraphs: number): string {
  // Match top-level block elements — paragraphs, headings, list items
  const blockRegex = /<(p|h[1-6]|blockquote|ul|ol)\b[^>]*>[\s\S]*?<\/\1>/gi;
  const blocks: string[] = [];
  let match: RegExpExecArray | null;
  let count = 0;

  while ((match = blockRegex.exec(html)) !== null && count < maxParagraphs) {
    blocks.push(match[0]);
    count++;
  }

  return blocks.join("\n");
}