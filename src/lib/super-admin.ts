/**
 * Server-only Super Admin authorization helper.
 * Reads allowed emails STRICTLY from `SUPER_ADMIN_EMAILS` env variable
 * (comma-separated, zero hardcoded emails in source code).
 */
export function getConfiguredSuperAdminEmails(): string[] {
  const raw = process.env.SUPER_ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowList = getConfiguredSuperAdminEmails();
  if (allowList.length === 0) return false;
  return allowList.includes(email.trim().toLowerCase());
}
