import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createServiceRoleClient } from "./supabase/server";
import { isSuperAdminEmail } from "./super-admin";
import type { UserRole } from "./types";

export const SESSION_COOKIE_NAME = "rx_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
}

/** Hash password with per-user 16-byte random salt + Node.js scrypt (64-byte derived key) */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/** Constant-time password verification using crypto.timingSafeEqual */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/** Create opaque DB session and set strictly HttpOnly cookie (never accessible to frontend JS) */
export async function createServerSession(userId: string): Promise<void> {
  const admin = createServiceRoleClient();
  if (!admin) throw new Error("Server database configuration is missing.");

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

  const { error } = await admin.from("app_sessions").insert({
    user_id: userId,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });
  if (error) throw new Error(error.message);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

/** Read and verify current HttpOnly session cookie on the server */
export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken || !/^[a-f0-9]{64}$/.test(rawToken)) {
    return null;
  }

  const admin = createServiceRoleClient();
  if (!admin) return null;

  const tokenHash = hashSessionToken(rawToken);
  const { data: sessionRow } = await admin
    .from("app_sessions")
    .select("user_id, expires_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (!sessionRow) return null;
  if (new Date(sessionRow.expires_at).getTime() <= Date.now()) {
    await admin.from("app_sessions").delete().eq("token_hash", tokenHash);
    return null;
  }

  const { data: userRow } = await admin
    .from("app_users")
    .select("id, email, role, full_name")
    .eq("id", sessionRow.user_id)
    .maybeSingle();

  if (!userRow) return null;

  const effectiveRole: UserRole = isSuperAdminEmail(userRow.email)
    ? "super_admin"
    : (userRow.role as UserRole);

  return {
    id: userRow.id,
    email: userRow.email,
    role: effectiveRole,
    fullName: userRow.full_name || userRow.email,
  };
}

export async function destroyServerSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const admin = createServiceRoleClient();
    if (admin) {
      await admin.from("app_sessions").delete().eq("token_hash", hashSessionToken(rawToken));
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}
