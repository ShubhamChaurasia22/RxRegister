import { NextRequest, NextResponse } from "next/server";
import { createAnonSupabaseClient, createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";
import { DEFAULT_SITE_CONFIG } from "@/lib/themes";
import { scanCopyForDmraViolations } from "@/lib/dmra-guard";
import { getStateProfile } from "@/lib/states";
import { translateTextFree } from "@/lib/translate";
import type { PublicStorefrontPayload, SiteConfig, SiteCustomCopy } from "@/lib/types";

async function resolveOwnerTenantId() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  const admin = createServiceRoleClient();
  if (!admin) return null;

  const { data: profile } = await admin
    .from("user_profiles")
    .select("tenant_id, role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile?.tenant_id) return null;
  return { tenantId: profile.tenant_id as string, userId: user.id, admin };
}

export async function GET() {
  const ctx = await resolveOwnerTenantId();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: tenant } = await ctx.admin
    .from("tenants")
    .select("id, slug, display_name_en, state_code, pharmacy_type, logo_url, site_config")
    .eq("id", ctx.tenantId)
    .single();

  let storefront: PublicStorefrontPayload | null = null;
  if (tenant?.slug) {
    const anon = createAnonSupabaseClient();
    if (anon) {
      const { data: rpcData } = await anon.rpc("get_public_storefront", {
        p_slug: tenant.slug,
      });
      if (rpcData) storefront = rpcData as PublicStorefrontPayload;
    }
  }

  return NextResponse.json({
    tenant,
    siteConfig: { ...DEFAULT_SITE_CONFIG, ...(tenant?.site_config as Partial<SiteConfig> | null) },
    storefront,
  });
}

export async function POST(req: NextRequest) {
  const ctx = await resolveOwnerTenantId();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { siteConfig?: SiteConfig };
  try {
    body = (await req.json()) as { siteConfig?: SiteConfig };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.siteConfig) {
    return NextResponse.json({ error: "Missing siteConfig" }, { status: 400 });
  }

  // Scan all custom copy across languages for prohibited DMRA 1954 / Rule 170 claims
  const copyBuckets = [
    body.siteConfig.customCopy?.en,
    body.siteConfig.customCopy?.hi,
    body.siteConfig.customCopy?.native,
  ];
  for (const bucket of copyBuckets) {
    if (!bucket) continue;
    const fieldsToScan: Record<string, string | undefined> = {
      heroTitle: bucket.heroTitle,
      heroSubtitle: bucket.heroSubtitle,
      announcement: bucket.announcement,
      about: bucket.about,
      ctaLabel: bucket.ctaLabel,
      counselingTitle: bucket.counselingTitle,
      counselingSubtitle: bucket.counselingSubtitle,
      stockBannerNote: bucket.stockBannerNote,
      footerNote: bucket.footerNote,
    };
    (bucket.services ?? []).forEach((s, i) => {
      fieldsToScan[`service_${i}`] = `${s.title} ${s.description}`;
    });
    (bucket.faqItems ?? []).forEach((f, i) => {
      fieldsToScan[`faq_${i}`] = `${f.question} ${f.answer}`;
    });
    const violations = scanCopyForDmraViolations(fieldsToScan);
    if (violations.length > 0) {
      return NextResponse.json(
        {
          error: `DMRA 1954 Compliance Block: "${violations[0].matchedText}" in ${violations[0].field}. ${violations[0].reason}`,
          violations,
        },
        { status: 400 }
      );
    }
  }

  // Auto-translate English copy to Hindi + State Native Language (skip native if state language is Hindi)
  const { data: tenantState } = await ctx.admin
    .from("tenants")
    .select("state_code")
    .eq("id", ctx.tenantId)
    .maybeSingle();
  const stateProfile = getStateProfile(tenantState?.state_code);
  const enCopy = body.siteConfig.customCopy?.en ?? DEFAULT_SITE_CONFIG.customCopy.en ?? {};

  async function translateBucket(targetLang: string, existing?: SiteCustomCopy): Promise<SiteCustomCopy> {
    const keys: Array<keyof Pick<SiteCustomCopy, "heroTitle" | "heroSubtitle" | "ctaLabel" | "about" | "announcement" | "counselingTitle" | "counselingSubtitle" | "stockBannerNote">> = [
      "heroTitle",
      "heroSubtitle",
      "ctaLabel",
      "about",
      "announcement",
      "counselingTitle",
      "counselingSubtitle",
      "stockBannerNote",
    ];
    const next: SiteCustomCopy = { ...(existing ?? {}) };
    await Promise.all(
      keys.map(async (k) => {
        const src = enCopy[k];
        if (src && !next[k]) {
          next[k] = await translateTextFree({ text: src, source: "en", target: targetLang });
        }
      })
    );
    return next;
  }

  const hiBucket = await translateBucket("hi", body.siteConfig.customCopy?.hi);
  const nativeBucket =
    stateProfile.native_language_code !== "hi" && stateProfile.native_language_code !== "en"
      ? await translateBucket(stateProfile.native_language_code, body.siteConfig.customCopy?.native)
      : undefined;

  const finalSiteConfig: SiteConfig = {
    ...body.siteConfig,
    customCopy: {
      ...body.siteConfig.customCopy,
      hi: hiBucket,
      ...(nativeBucket ? { native: nativeBucket } : {}),
    },
  };

  const { error } = await ctx.admin
    .from("tenants")
    .update({ site_config: finalSiteConfig })
    .eq("id", ctx.tenantId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, siteConfig: finalSiteConfig });
}
