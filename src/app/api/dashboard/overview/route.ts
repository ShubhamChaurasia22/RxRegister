import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";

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
  return { tenantId: profile.tenant_id as string, userId: user.id, admin };
}

export async function GET() {
  const ctx = await getTenantCtx();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [bRes, eRes, lRes, pRes] = await Promise.all([
    ctx.admin
      .from("inventory_batches")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", ctx.tenantId)
      .eq("is_expired_quarantined", false),
    ctx.admin
      .from("inventory_batches")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", ctx.tenantId)
      .eq("is_expired_quarantined", true),
    ctx.admin
      .from("drug_licences")
      .select("id, form_type, licence_number, expiry_date, verification_status")
      .eq("tenant_id", ctx.tenantId)
      .order("form_type"),
    ctx.admin
      .from("pharmacists")
      .select("id, full_name, qualification, upspc_reg_no, upspc_valid_upto, photo_url, is_on_duty, is_primary")
      .eq("tenant_id", ctx.tenantId)
      .eq("is_active", true)
      .order("is_on_duty", { ascending: false }),
  ]);

  return NextResponse.json({
    batchCount: bRes.count ?? 0,
    expiredCount: eRes.count ?? 0,
    licences: lRes.data ?? [],
    pharmacists: pRes.data ?? [],
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getTenantCtx();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    action?: string;
    pharmacistId?: string;
    shiftAction?: "check_in" | "check_out";
    pharmacyType?: "retail" | "hospital";
  } | null;

  if (body?.action === "toggle_shift" && body.pharmacistId) {
    const { error } = await ctx.admin
      .from("pharmacists")
      .update({ is_on_duty: body.shiftAction === "check_in" })
      .eq("id", body.pharmacistId)
      .eq("tenant_id", ctx.tenantId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (body?.action === "switch_pharmacy_type" && (body.pharmacyType === "retail" || body.pharmacyType === "hospital")) {
    const { error } = await ctx.admin
      .from("tenants")
      .update({ pharmacy_type: body.pharmacyType })
      .eq("id", ctx.tenantId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
