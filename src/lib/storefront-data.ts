import { createAnonSupabaseClient } from "./supabase/server";
import { getSampleStorefrontBySlug } from "./sample-storefronts";
import type { PublicStorefrontPayload } from "./types";

export interface StorefrontLookupResult {
  payload: PublicStorefrontPayload | null;
  source: "supabase" | "sample" | "not_found";
}

export async function fetchPublicStorefront(
  slug: string
): Promise<StorefrontLookupResult> {
  const cleanSlug = slug.toLowerCase().trim();
  const anon = createAnonSupabaseClient();

  if (anon) {
    try {
      const { data, error } = await anon.rpc("get_public_storefront", {
        p_slug: cleanSlug,
      });
      if (!error && data) {
        return {
          payload: data as PublicStorefrontPayload,
          source: "supabase",
        };
      }
    } catch {
      // Fall through to honest sample check for demo slugs when DB is offline/unmigrated.
    }
  }

  const sample = getSampleStorefrontBySlug(cleanSlug);
  if (sample) {
    return { payload: sample, source: "sample" };
  }

  return { payload: null, source: "not_found" };
}
