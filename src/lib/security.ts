/**
 * Shared client/server security helpers.
 */

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
const CONTROL_CHAR_RE = /[\u0000-\u001F\u007F]/;

/**
 * Allows only relative same-origin redirect paths (e.g. "/dashboard?tab=1").
 * Rejects protocol-relative URLs ("//evil.com"), backslashes, absolute URLs,
 * and control characters.
 */
export function sanitizeRedirectPath(
  raw: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//")) return fallback;
  if (trimmed.includes("\\")) return fallback;
  if (CONTROL_CHAR_RE.test(trimmed)) return fallback;
  return trimmed;
}

/**
 * Formats a value as a RFC-4180 CSV cell while neutralizing spreadsheet
 * formula injection (CWE-1236) by prefixing leading =, +, -, @, tab, or CR.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  if (FORMULA_PREFIX_RE.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}
