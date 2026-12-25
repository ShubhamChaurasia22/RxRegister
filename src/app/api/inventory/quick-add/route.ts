import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";
import type { ProductCategory } from "@/lib/types";

const QuickAddSchema = z.object({
  items: z
    .array(
      z.object({
        brand_name: z.string().min(2),
        generic_salt: z.string().min(2),
        category: z.enum(["medicine", "medical_device", "surgical_consumable", "nutraceutical"]),
        pack_size: z.string().default("1 Strip"),
        manufacturer_name: z.string().default("Standard Pharma"),
        in_stock: z.boolean(),
      })
    )
    .min(1)
    .max(50),
});

/**
 * Village / No-Computer 1-Tap Stock Sync:
 * Allows rural/mobile-only shops to mark essential medicines In Stock / Out of Stock
 * without Excel, Marg ERP, or a desktop computer.
 */
export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 500 });
  }

  const { data: profile } = await admin
    .from("user_profiles")
    .select("tenant_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile?.tenant_id) {
    return NextResponse.json({ error: "Complete pharmacy onboarding first." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = QuickAddSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid stock items" }, { status: 400 });
  }

  const defaultExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const rows = parsed.data.items.map((item) => ({
    tenant_id: profile.tenant_id as string,
    category: item.category as ProductCategory,
    brand_name: item.brand_name,
    generic_salt: item.generic_salt,
    pack_size: item.pack_size,
    manufacturer_name: item.manufacturer_name,
    hsn_code: "3004",
    drug_schedule: "otc",
    batch_no: "QUICK-MOBILE",
    expiry_date: defaultExpiry,
    invoice_ptr: 0,
    gst_slab: 12,
    trade_discount_pct: 0,
    scheme_paid_qty: 1,
    scheme_free_qty: 0,
    gst_inclusive_ptr: 0,
    net_effective_ptr: 0,
    ptc_price: 0,
    mrp: 0,
    quantity_available: item.in_stock ? 25 : 0,
    low_stock_threshold: 5,
  }));

  const { error } = await admin
    .from("inventory_batches")
    .upsert(rows, { onConflict: "tenant_id,brand_name,pack_size,batch_no" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await admin
    .from("tenants")
    .update({
      last_stock_updated_at: new Date().toISOString(),
      compliance_state: "COMPLIANT_GREEN",
    })
    .eq("id", profile.tenant_id);

  await admin.from("compliance_audit_logs").insert({
    tenant_id: profile.tenant_id,
    event_type: "MOBILE_QUICK_STOCK_UPDATE",
    actor_user_id: user.id,
    metadata: { count: rows.length },
  });

  return NextResponse.json({ ok: true, count: rows.length });
}
