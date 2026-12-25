import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";
import { calculatePtrTiers } from "@/lib/pricing";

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

  const { data, error } = await ctx.admin
    .from("inventory_batches")
    .select("*")
    .eq("tenant_id", ctx.tenantId)
    .order("expiry_date", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ rows: data ?? [] });
}

export async function POST(req: NextRequest) {
  const ctx = await getTenantCtx();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!form?.brand_name || !form?.batch_no || !form?.expiry_date) {
    return NextResponse.json({ error: "Brand name, batch no., and expiry date are required." }, { status: 400 });
  }

  const ptc = Number(form.ptc_price) || 0;
  const mrp = Number(form.mrp) || ptc;
  if (ptc > mrp) {
    return NextResponse.json({ error: "PTC (selling price) cannot exceed MRP." }, { status: 400 });
  }

  const tiers = calculatePtrTiers({
    invoicePtr: Number(form.invoice_ptr) || 0,
    gstSlab: Number(form.gst_slab) || 12,
    tradeDiscountPct: Number(form.trade_discount_pct) || 0,
    schemePaidQty: Math.max(1, Number(form.scheme_paid_qty) || 1),
    schemeFreeQty: Math.max(0, Number(form.scheme_free_qty) || 0),
  });

  const { error } = await ctx.admin.from("inventory_batches").upsert(
    {
      tenant_id: ctx.tenantId,
      category: String(form.category || "medicine"),
      brand_name: String(form.brand_name).trim(),
      generic_salt: String(form.generic_salt || "Unspecified").trim(),
      dosage_form: form.dosage_form ? String(form.dosage_form).trim() : null,
      pack_size: String(form.pack_size || "1 Strip").trim(),
      manufacturer_name: String(form.manufacturer_name || "Unspecified").trim(),
      batch_no: String(form.batch_no).trim().toUpperCase(),
      expiry_date: String(form.expiry_date),
      invoice_ptr: tiers.invoicePtr,
      gst_slab: Number(form.gst_slab) || 12,
      trade_discount_pct: Number(form.trade_discount_pct) || 0,
      scheme_paid_qty: Math.max(1, Number(form.scheme_paid_qty) || 1),
      scheme_free_qty: Math.max(0, Number(form.scheme_free_qty) || 0),
      gst_inclusive_ptr: tiers.gstInclusivePtr,
      net_effective_ptr: tiers.netEffectivePtr,
      ptc_price: ptc,
      mrp,
      quantity_available: Math.max(0, parseInt(String(form.quantity_available ?? "0"), 10) || 0),
      low_stock_threshold: Math.max(0, parseInt(String(form.low_stock_threshold ?? "10"), 10) || 10),
      rack_location: form.rack_location ? String(form.rack_location).trim() : null,
    },
    { onConflict: "tenant_id,brand_name,pack_size,batch_no" }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await ctx.admin
    .from("tenants")
    .update({ last_stock_updated_at: new Date().toISOString(), compliance_state: "COMPLIANT_GREEN" })
    .eq("id", ctx.tenantId);

  await ctx.admin.from("compliance_audit_logs").insert({
    tenant_id: ctx.tenantId,
    event_type: "STOCK_BATCH_UPSERT",
    actor_user_id: ctx.userId,
    sku_count_published: 1,
    metadata: { brand_name: form.brand_name, batch_no: form.batch_no },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const ctx = await getTenantCtx();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing batch id" }, { status: 400 });

  const { error } = await ctx.admin
    .from("inventory_batches")
    .delete()
    .eq("id", id)
    .eq("tenant_id", ctx.tenantId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
