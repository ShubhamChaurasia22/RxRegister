import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser, hashPassword } from "@/lib/server-auth";
import { runAutomatedKycCheckForLicence } from "@/lib/kyc-automation";

async function requireSuperAdmin(): Promise<{ ok: boolean; userId: string | null; email: string | null }> {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "super_admin") {
    return { ok: false, userId: null, email: null };
  }
  return { ok: true, userId: user.id, email: user.email };
}

export async function GET(req: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
  }

  const admin = createServiceRoleClient();
  if (!admin) {
    return NextResponse.json({
      ok: true,
      dbReady: false,
      note: "SUPABASE_SERVICE_ROLE_KEY not configured.",
      tenants: [],
      licences: [],
      duplicates: [],
    });
  }

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const state = (url.searchParams.get("state") || "ALL").trim().toUpperCase();
  const page = Math.max(1, Number(url.searchParams.get("page") || "1") || 1);
  const limit = Math.min(100, Math.max(10, Number(url.searchParams.get("limit") || "25") || 25));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let tenantQuery = admin
    .from("tenants")
    .select(
      "id, display_name_en, slug, pharmacy_type, state_code, district_code, last_stock_updated_at, is_public_active, custom_domain, domain_status, kyc_status",
      { count: "exact" }
    )
    .not("slug", "like", "deleted-%")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (state !== "ALL") {
    tenantQuery = tenantQuery.eq("state_code", state);
  }
  if (q) {
    tenantQuery = tenantQuery.or(
      `display_name_en.ilike.%${q}%,slug.ilike.%${q}%,district_code.ilike.%${q}%`
    );
  }

  let licenceQuery = admin
    .from("drug_licences")
    .select(
      "id, tenant_id, form_type, licence_number, licence_holder_name, expiry_date, verification_status",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (q) {
    licenceQuery = licenceQuery.or(
      `licence_number.ilike.%${q}%,licence_holder_name.ilike.%${q}%`
    );
  }

  const [tRes, lRes, pRes, dRes, cRes, kRes, inqRes] = await Promise.all([
    tenantQuery,
    licenceQuery,
    admin
      .from("pharmacists")
      .select("id, tenant_id, full_name, upspc_reg_no")
      .eq("is_active", true),
    admin
      .from("custom_domain_requests")
      .select("id, tenant_id, requested_domain, contact_phone, requirements_note, status, admin_notes, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    admin
      .from("consent_records")
      .select("id, tenant_id, signatory_name, signature_sha256, ip_address, consent_version, signed_at")
      .order("signed_at", { ascending: false })
      .limit(100),
    admin
      .from("kyc_documents")
      .select("id, tenant_id, doc_type, storage_path, status, rejection_reason, uploaded_at")
      .order("uploaded_at", { ascending: false })
      .limit(100),
    admin
      .from("compliance_audit_logs")
      .select("id, tenant_id, event_type, metadata, created_at")
      .in("event_type", ["SUPPORT_INQUIRY", "REPORT_MISUSE"])
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (tRes.error || lRes.error || pRes.error) {
    const errMsg = tRes.error?.message || lRes.error?.message || pRes.error?.message || "Database error";
    const missingTable =
      /schema cache|does not exist|PGRST205/i.test(errMsg);
    return NextResponse.json({
      ok: true,
      dbReady: !missingTable,
      note: missingTable
        ? "Database tables are not migrated yet. Run pnpm db:migrate on your Supabase database."
        : errMsg,
      tenants: [],
      licences: [],
      duplicates: [],
    });
  }

  const byUpspc = new Map<string, { tenants: Set<string>; names: string[] }>();
  for (const p of pRes.data ?? []) {
    const key = String(p.upspc_reg_no ?? "").trim().toUpperCase();
    if (!key) continue;
    const entry = byUpspc.get(key) ?? { tenants: new Set<string>(), names: [] };
    entry.tenants.add(String(p.tenant_id));
    entry.names.push(String(p.full_name));
    byUpspc.set(key, entry);
  }
  const duplicates: Array<{ upspc: string; count: number; names: string[] }> = [];
  byUpspc.forEach((val, key) => {
    if (val.tenants.size > 1) {
      duplicates.push({ upspc: key, count: val.tenants.size, names: val.names });
    }
  });

  const kycWithUrls = await Promise.all(
    (kRes.data ?? []).map(async (doc) => {
      const { data: signed } = await admin.storage
        .from("kyc-private")
        .createSignedUrl(doc.storage_path, 60)
        .catch(() => ({ data: null }));
      return { ...doc, signed_url: signed?.signedUrl ?? null };
    })
  );

  return NextResponse.json({
    ok: true,
    dbReady: true,
    page,
    limit,
    totalTenants: tRes.count ?? (tRes.data?.length ?? 0),
    totalLicences: lRes.count ?? (lRes.data?.length ?? 0),
    tenants: tRes.data ?? [],
    licences: lRes.data ?? [],
    duplicates,
    domainRequests: dRes.data ?? [],
    consentRecords: cRes.data ?? [],
    kycDocuments: kycWithUrls,
    inquiries: inqRes.data ?? [],
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as {
    action?: string;
    id?: string;
    status?: string;
    tenantId?: string;
    newPassword?: string;
    customDomain?: string;
    adminNotes?: string;
  } | null;

  const admin = createServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY not configured" }, { status: 503 });
  }

  if (body?.action === "auto_verify_kyc") {
    const { data: pendingLicences } = await admin
      .from("drug_licences")
      .select("id")
      .eq("verification_status", "pending")
      .limit(100);

    let verifiedCount = 0;
    let flaggedCount = 0;
    for (const row of pendingLicences ?? []) {
      const result = await runAutomatedKycCheckForLicence(admin, row.id);
      if (!result) continue;
      if (result.recommendedStatus !== "pending") {
        await admin
          .from("drug_licences")
          .update({
            verification_status: result.recommendedStatus,
            rejection_reason: result.reasons.length > 0 ? result.reasons.join(" ") : null,
            verified_at: result.recommendedStatus === "verified" ? new Date().toISOString() : null,
          })
          .eq("id", row.id);
      }
      if (result.passed) verifiedCount++;
      else flaggedCount++;
    }
    return NextResponse.json({
      ok: true,
      audited: (pendingLicences ?? []).length,
      verifiedCount,
      flaggedCount,
    });
  }

  if (body?.action === "delete_tenant") {
    if (!body.tenantId) return NextResponse.json({ error: "tenantId required" }, { status: 400 });
    const tid = body.tenantId;

    const { data: tenantRow } = await admin
      .from("tenants")
      .select("slug, display_name_en")
      .eq("id", tid)
      .maybeSingle();

    await Promise.all([
      admin.from("pharmacists").delete().eq("tenant_id", tid),
      admin.from("drug_licences").delete().eq("tenant_id", tid),
      admin.from("inventory_batches").delete().eq("tenant_id", tid),
      admin.from("consent_records").delete().eq("tenant_id", tid),
      admin.from("custom_domain_requests").delete().eq("tenant_id", tid),
      admin.from("kyc_documents").delete().eq("tenant_id", tid),
      admin.from("user_profiles").delete().eq("tenant_id", tid),
      tenantRow?.slug
        ? admin.from("public_storefront_versions").delete().eq("slug", tenantRow.slug)
        : Promise.resolve(),
    ]);

    const { error: delErr } = await admin.from("tenants").delete().eq("id", tid);
    if (delErr) {
      // If immutable compliance_audit_logs block cascade DELETE, archive & unlist cleanly
      const archivedSlug = `deleted-${tenantRow?.slug || tid.slice(0, 8)}-${Date.now()}`;
      const { error: archErr } = await admin
        .from("tenants")
        .update({
          is_public_active: false,
          slug: archivedSlug,
          custom_domain: null,
          domain_status: "shared",
          display_name_en: `[Deleted] ${tenantRow?.display_name_en || "Pharmacy"}`,
        })
        .eq("id", tid);
      if (archErr) return NextResponse.json({ error: archErr.message }, { status: 500 });
      return NextResponse.json({ ok: true, mode: "archived_with_audit_log" });
    }
    return NextResponse.json({ ok: true, mode: "deleted" });
  }

  if (body?.action === "delete_domain_request") {
    if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const { error } = await admin.from("custom_domain_requests").delete().eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (body?.action === "toggle_tenant_active") {
    if (!body.tenantId) return NextResponse.json({ error: "tenantId required" }, { status: 400 });
    const nextActive = body.status === "activate";
    const { error } = await admin
      .from("tenants")
      .update({ is_public_active: nextActive })
      .eq("id", body.tenantId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, is_public_active: nextActive });
  }

  if (body?.action === "switch_tenant_type") {
    if (!body.tenantId || (body.status !== "retail" && body.status !== "hospital")) {
      return NextResponse.json({ error: "Invalid tenantId or pharmacy type" }, { status: 400 });
    }
    const { error } = await admin
      .from("tenants")
      .update({ pharmacy_type: body.status })
      .eq("id", body.tenantId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, pharmacy_type: body.status });
  }

  if (body?.action === "reset_password") {
    if (!body.tenantId || !body.newPassword || body.newPassword.length < 8) {
      return NextResponse.json({ error: "Provide tenantId and password (min 8 chars)." }, { status: 400 });
    }
    const { data: ownerProfile } = await admin
      .from("user_profiles")
      .select("user_id")
      .eq("tenant_id", body.tenantId)
      .eq("role", "owner")
      .limit(1)
      .maybeSingle();

    if (!ownerProfile?.user_id) {
      return NextResponse.json({ error: "No owner user found for this pharmacy." }, { status: 404 });
    }
    const { error: pwErr } = await admin
      .from("app_users")
      .update({ password_hash: hashPassword(body.newPassword), updated_at: new Date().toISOString() })
      .eq("id", ownerProfile.user_id);
    if (pwErr) {
      return NextResponse.json({ error: pwErr.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, message: "Owner password updated." });
  }

  if (body?.action === "update_domain_request") {
    if (!body.id || !body.status) {
      return NextResponse.json({ error: "Invalid domain request payload." }, { status: 400 });
    }
    const { error: dErr } = await admin
      .from("custom_domain_requests")
      .update({
        status: body.status,
        admin_notes: body.adminNotes ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.id);

    if (dErr) return NextResponse.json({ error: dErr.message }, { status: 500 });

    if (body.status === "completed" && body.tenantId && body.customDomain) {
      await admin
        .from("tenants")
        .update({
          custom_domain: body.customDomain.trim().toLowerCase(),
          domain_status: "connected",
        })
        .eq("id", body.tenantId);
    }
    return NextResponse.json({ ok: true });
  }

  if (!body?.id || (body.status !== "verified" && body.status !== "rejected")) {
    return NextResponse.json({ error: "Invalid licence decision payload" }, { status: 400 });
  }

  const { error } = await admin
    .from("drug_licences")
    .update({
      verification_status: body.status,
      verified_at: new Date().toISOString(),
    })
    .eq("id", body.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: body.id, status: body.status });
}
