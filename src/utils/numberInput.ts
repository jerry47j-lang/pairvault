/**
 * Clean numeric string sanitizer for financial inputs.
 * - Allows backspacing all the way to completely empty `""` (never traps at 0 or 1000).
 * - Strips accidental leading zeros (e.g., typing "350000" when value is "0" becomes "350000", not "0350000").
 * - Safely parses empty string to 0 when computing totals or submitting.
 */
export function sanitizeNumericInput(raw: string, allowDecimal = false): string {
  if (!raw) return '';
  if (allowDecimal) {
    const cleaned = raw.replace(/[^\d.]/g, '');
    const parts = cleaned.split('.');
    const intPart = parts[0].length > 1 ? parts[0].replace(/^0+/, '') || '0' : parts[0];
    return parts.length > 1 ? `${intPart}.${parts.slice(1).join('')}` : intPart;
  }
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.length > 1) {
    return digits.replace(/^0+/, '') || '0';
  }
  return digits;
}

export function parseNumericInput(raw: string): number {
  if (!raw.trim()) return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}
