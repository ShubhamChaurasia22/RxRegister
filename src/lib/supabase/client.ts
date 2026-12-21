import { createBrowserClient } from "@supabase/ssr";

/**
 * Strips accidental trailing paths like `/rest/v1/` so Supabase Auth and REST
 * always target the project origin (e.g. `https://<ref>.supabase.co`).
 */
export function normalizeSupabaseUrl(raw: string): string {
  const trimmed = raw.trim();
  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase environment variables are missing.");
  }
  return createBrowserClient(normalizeSupabaseUrl(url), key);
}
