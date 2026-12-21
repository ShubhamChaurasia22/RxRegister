import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@workos-inc/authkit-nextjs";
import { createServerSupabaseClient, createServiceRoleClient } from "@/lib/supabase/server";
import { isSuperAdminEmail } from "@/lib/super-admin";

async function requireSuperAdmin(): Promise<{ ok: boolean; userId: string | null; email: string | null }> {
  try {
    const workos = await withAuth();
    if (workos?.user?.email && isSuperAdminEmail(workos.user.email)) {
      return { ok: true, userId: workos.user.id, email: workos.user.email };
    }
  } catch {
    // ignore
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, userId: null, email: null };
    if (isSuperAdminEmail(user.email)) {
      return { ok: true, userId: user.id, email: user.email ?? null };
    }
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();
    if (profile?.role === "super_admin") {
      return { ok: true, userId: user.id, email: user.email ?? null };
    }
  } catch {
    // ignore
  }

  return { ok: false, userId: null, email: null };
}

export async function GET() {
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

  const [tRes, lRes, pRes] = await Promise.all([
    admin
      .from("tenants")
      .select("id, display_name_en, slug, pharmacy_type, district_code, last_stock_updated_at, is_public_active")
      .order("created_at", { ascending: false })
      .limit(100),
    admin
      .from("drug_licences")
      .select("id, tenant_id, form_type, licence_number, licence_holder_name, expiry_date, verification_status")
      .order("created_at", { ascending: false })
      .limit(100),
    admin
      .from("pharmacists")
      .select("id, tenant_id, full_name, upspc_reg_no")
      .eq("is_active", true),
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

  return NextResponse.json({
    ok: true,
    dbReady: true,
    tenants: tRes.data ?? [],
    licences: lRes.data ?? [],
    duplicates,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    status?: string;
  } | null;

  if (!body?.id || (body.status !== "verified" && body.status !== "rejected")) {
    return NextResponse.json({ error: "Invalid licence decision payload" }, { status: 400 });
  }

  const admin = createServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY not configured" }, { status: 503 });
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
