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

  const { data } = await ctx.admin
    .from("master_medicines")
    .select(
      "id, category, brand_name, generic_salt, dosage_form, pack_size, manufacturer_name, marketer_name, hsn_code, gst_slab, drug_schedule"
    )
    .limit(500);

  return NextResponse.json({ masters: data ?? [] });
}

export async function POST(req: NextRequest) {
  const ctx = await getTenantCtx();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    rows?: Array<Record<string, unknown>>;
    filename?: string;
    erpPreset?: string;
    quarantinedCount?: number;
  } | null;

  const readyRows = body?.rows ?? [];
  if (!Array.isArray(readyRows) || readyRows.length === 0) {
    return NextResponse.json({ error: "No valid rows to publish." }, { status: 400 });
  }

  const upsertRows = readyRows.map((r) => ({
    tenant_id: ctx.tenantId,
    category: String(r.category || "medicine"),
    brand_name: String(r.brand_name || "").trim(),
    generic_salt: String(r.generic_salt || "Unspecified salt").trim(),
    pack_size: String(r.pack_size || "Pack of 1").trim(),
    manufacturer_name: String(r.manufacturer_name || "Unspecified").trim(),
    hsn_code: String(r.hsn_code || "3004"),
    drug_schedule: String(r.drug_schedule || "h"),
    batch_no: String(r.batch_no || "IMPORT").trim().toUpperCase(),
    expiry_date: String(r.expiry_date),
    invoice_ptr: Number(r.invoice_ptr) || 0,
    gst_slab: Number(r.gst_slab) || 12,
    trade_discount_pct: Number(r.trade_discount_pct) || 0,
    scheme_paid_qty: Math.max(1, Number(r.scheme_paid_qty) || 1),
    scheme_free_qty: Math.max(0, Number(r.scheme_free_qty) || 0),
    net_effective_ptr: Number(r.net_effective_ptr) || 0,
    ptc_price: Number(r.ptc_price) || 0,
    mrp: Number(r.mrp) || 0,
    quantity_available: Math.max(0, Number(r.quantity_available) || 0),
    rack_location: r.rack_location ? String(r.rack_location) : null,
  }));

  const { error } = await ctx.admin
    .from("inventory_batches")
    .upsert(upsertRows, { onConflict: "tenant_id,brand_name,pack_size,batch_no" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await ctx.admin
    .from("tenants")
    .update({ last_stock_updated_at: new Date().toISOString(), compliance_state: "COMPLIANT_GREEN" })
    .eq("id", ctx.tenantId);

  await ctx.admin.from("compliance_audit_logs").insert({
    tenant_id: ctx.tenantId,
    event_type: "EXCEL_STOCK_IMPORT",
    actor_user_id: ctx.userId,
    sku_count_published: upsertRows.length,
    metadata: {
      filename: body?.filename || "stock_import.xlsx",
      erp_preset: body?.erpPreset || "custom",
      quarantined: body?.quarantinedCount ?? 0,
    },
  });

  return NextResponse.json({ ok: true, committed: upsertRows.length });
}
