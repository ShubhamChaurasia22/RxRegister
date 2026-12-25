import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";
import { sendSupportEmail } from "@/lib/mailer";

const RequestSchema = z.object({
  requested_domain: z.string().max(120).optional().nullable(),
  contact_phone: z.string().min(8).max(20),
  requirements_note: z.string().min(10).max(1500),
});

async function getTenantCtx() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  const admin = createServiceRoleClient();
  if (!admin) return null;

  const { data: profile } = await admin
    .from("user_profiles")
    .select("tenant_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile?.tenant_id) return null;
  return { tenantId: profile.tenant_id as string, admin };
}

export async function GET() {
  const ctx = await getTenantCtx();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [{ data: tenant }, { data: requests }] = await Promise.all([
    ctx.admin
      .from("tenants")
      .select("slug, custom_domain, domain_status")
      .eq("id", ctx.tenantId)
      .single(),
    ctx.admin
      .from("custom_domain_requests")
      .select("*")
      .eq("tenant_id", ctx.tenantId)
      .order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({ tenant, requests: requests ?? [] });
}

export async function POST(req: NextRequest) {
  const ctx = await getTenantCtx();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request" },
      { status: 400 }
    );
  }

  const rawDomain = parsed.data.requested_domain?.trim().toLowerCase() || null;
  if (rawDomain) {
    if (!/^[a-z0-9][a-z0-9.-]+\.[a-z]{2,}$/.test(rawDomain)) {
      return NextResponse.json(
        { error: "Enter a valid domain name (e.g. yourpharmacy.in)." },
        { status: 400 }
      );
    }
    if (/(gov\.in|nic\.in|upfsda|cdsco|rxregister|mohfw|pharmacycouncil)/i.test(rawDomain)) {
      return NextResponse.json(
        {
          error:
            "Reserved government, regulatory, or platform domains cannot be requested (Trade Marks Act / INDRP / UDRP protection).",
        },
        { status: 400 }
      );
    }
  }

  const { error } = await ctx.admin.from("custom_domain_requests").insert({
    tenant_id: ctx.tenantId,
    requested_domain: rawDomain,
    contact_phone: parsed.data.contact_phone.trim(),
    requirements_note: parsed.data.requirements_note.trim(),
    status: "new",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await ctx.admin
    .from("tenants")
    .update({ domain_status: "requested" })
    .eq("id", ctx.tenantId)
    .eq("domain_status", "shared");

  await sendSupportEmail({
    subject: `[BYOP Custom Domain] Request for ${rawDomain || "custom site"}`,
    text: [
      `Tenant ID: ${ctx.tenantId}`,
      `Requested Domain: ${rawDomain || "Not specified"}`,
      `Phone: ${parsed.data.contact_phone.trim()}`,
      `Notes:\n${parsed.data.requirements_note.trim()}`,
    ].join("\n"),
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
