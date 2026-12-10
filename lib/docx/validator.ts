/**
 * Validates an uploaded file before processing.
 * Checks extension, MIME type, size, and magic bytes.
 */

export const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4MB
export const DOCX_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export async function validateDocxFile(file: File): Promise<ValidationResult> {
  // 1. Extension check
  if (!file.name.toLowerCase().endsWith(".docx")) {
    return {
      valid: false,
      error: "File must have a .docx extension",
    };
  }

  // 2. Size check
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File is too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum is 4MB.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "File is empty",
    };
  }

  // 3. MIME type check (browser-provided; can be spoofed, so we check magic bytes too)
  // Note: Some browsers/OSes report different MIME types for .docx, so we don't
  // hard-fail on MIME alone — magic byte check is the real test.
  if (file.type && file.type !== DOCX_MIME_TYPE && file.type !== "") {
    // Allow application/octet-stream and zip-related MIME types that some browsers report
    const allowedAlternativeTypes = [
      "application/octet-stream",
      "application/zip",
      "application/x-zip-compressed",
    ];
    if (!allowedAlternativeTypes.includes(file.type)) {
      return {
        valid: false,
        error: "File does not appear to be a Word document",
      };
    }
  }

  // 4. Magic byte check — .docx files are ZIP archives, so they start with "PK"
  const headerBuffer = await file.slice(0, 4).arrayBuffer();
  const headerBytes = new Uint8Array(headerBuffer);

  // "PK" = 0x50 0x4B (the start of any ZIP file)
  if (headerBytes[0] !== 0x50 || headerBytes[1] !== 0x4b) {
    return {
      valid: false,
      error:
        "File does not appear to be a valid .docx document (invalid file signature)",
    };
  }

  return { valid: true };
}