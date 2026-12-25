import { cache } from "react";
import { createAnonSupabaseClient } from "./supabase/server";
import type { PublicStorefrontPayload } from "./types";

export interface StorefrontLookupResult {
  payload: PublicStorefrontPayload | null;
  source: "supabase" | "not_found";
}

// Deduplicate generateMetadata + Page render RPC calls within a single request
export const fetchPublicStorefront = cache(
  async (slug: string): Promise<StorefrontLookupResult> => {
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
        // Database offline or unmigrated
      }
    }

    return { payload: null, source: "not_found" };
  }
);
