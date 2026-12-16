/**
 * Normalize a Kenyan phone number to M-Pesa format: 254XXXXXXXXX (12 digits, no +).
 * Returns null if the number cannot be normalized.
 *
 * Accepts:
 *   0712345678     → 254712345678
 *   712345678      → 254712345678
 *   +254712345678  → 254712345678
 *   254712345678   → 254712345678
 *   With spaces/dashes: 0712-345-678 → 254712345678
 */
export function normalizeKenyanPhone(raw: string): string | null {
  // Strip everything except digits
  const digits = raw.replace(/\D/g, "");

  // Handle different input formats
  let normalized: string;

  if (digits.length === 12 && digits.startsWith("254")) {
    // Already in 254XXXXXXXXX format
    normalized = digits;
  } else if (digits.length === 10 && digits.startsWith("0")) {
    // 0XXXXXXXXX → 254XXXXXXXXX
    normalized = "254" + digits.slice(1);
  } else if (digits.length === 9) {
    // XXXXXXXXX → 254XXXXXXXXX
    normalized = "254" + digits;
  } else {
    return null;
  }

  // Verify it's a valid Safaricom mobile number (254 7XX XXX XXX or 254 1XX XXX XXX)
  if (!/^254[17]\d{8}$/.test(normalized)) {
    return null;
  }

  return normalized;
}

/**
 * Format a normalized phone number for display: 254712345678 → 0712 345 678
 */
export function formatPhoneForDisplay(normalized: string): string {
  if (!/^254\d{9}$/.test(normalized)) return normalized;
  const local = "0" + normalized.slice(3);
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}