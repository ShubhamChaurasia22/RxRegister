import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceRoleClient } from "@/lib/supabase/server";

const TrackSchema = z.object({
  path: z.string().min(1).max(200),
  event: z.enum(["pageview", "qr_scan", "whatsapp_click", "call_click", "medicine_search"]).default("pageview"),
  slug: z.string().max(80).optional().nullable(),
  visitorId: z.string().min(4).max(128).optional().nullable(),
  referrer: z.string().max(300).optional().nullable(),
});

function hashVisitorId(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = TrackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid analytics payload" }, { status: 400 });
  }

  const admin = createServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ ok: true, stored: false });
  }

  const { path, event, slug, visitorId, referrer } = parsed.data;

  // Derive tenant slug from explicit slug or first path segment (/<slug>/...)
  const firstSeg = path.split("/").filter(Boolean)[0] || "";
  const reserved = new Set([
    "login",
    "onboarding",
    "dashboard",
    "admin",
    "pricing",
    "about",
    "contact",
    "terms",
    "privacy",
    "demo",
    "compliance-guide",
  ]);
  const candidateSlug = slug || (!reserved.has(firstSeg) ? firstSeg : "");

  let tenantId: string | null = null;
  if (candidateSlug) {
    const { data: t } = await admin
      .from("tenants")
      .select("id")
      .eq("slug", candidateSlug.toLowerCase())
      .maybeSingle();
    tenantId = t?.id ?? null;
  }

  if (!tenantId) {
    const { data: fallback } = await admin.from("tenants").select("id").limit(1).maybeSingle();
    tenantId = fallback?.id ?? null;
  }

  if (!tenantId) {
    return NextResponse.json({ ok: true, stored: false });
  }

  const ipFallback = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  const fpHash = hashVisitorId(visitorId || ipFallback);

  await admin.from("compliance_audit_logs").insert({
    tenant_id: tenantId,
    event_type: "ANALYTICS_EVENT",
    metadata: {
      event,
      path,
      slug: candidateSlug || null,
      visitor_hash: fpHash,
      referrer: referrer || null,
    },
  });

  return NextResponse.json({ ok: true, stored: true });
}
