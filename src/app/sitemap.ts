import type { MetadataRoute } from "next";
import { createServiceRoleClient } from "@/lib/supabase/server";

export const revalidate = 3600; // Cache sitemap for 1 hour to minimize DB & CPU usage

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://byop-beige.vercel.app").replace(/\/+$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/compliance-guide`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/demo`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];

  const admin = createServiceRoleClient();
  if (!admin) return staticRoutes;

  const { data: tenants } = await admin
    .from("tenants")
    .select("slug, last_stock_updated_at")
    .eq("is_public_active", true)
    .limit(500);

  const subpages = ["license-details", "registered-pharmacists", "medicines", "about", "contact"];
  const tenantRoutes: MetadataRoute.Sitemap = [];

  for (const t of tenants ?? []) {
    const mod = t.last_stock_updated_at ? new Date(t.last_stock_updated_at) : now;
    tenantRoutes.push({
      url: `${baseUrl}/${t.slug}`,
      lastModified: mod,
      changeFrequency: "daily",
      priority: 0.85,
    });
    for (const sub of subpages) {
      tenantRoutes.push({
        url: `${baseUrl}/${t.slug}/${sub}`,
        lastModified: mod,
        changeFrequency: "weekly",
        priority: 0.65,
      });
    }
  }

  return [...staticRoutes, ...tenantRoutes];
}
