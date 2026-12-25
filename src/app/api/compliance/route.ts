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

  const [logsRes, phWithShiftRes, licRes, invRes, tenantRes] = await Promise.all([
    ctx.admin
      .from("compliance_audit_logs")
      .select("id, event_type, sku_count_published, metadata, created_at")
      .eq("tenant_id", ctx.tenantId)
      .order("created_at", { ascending: false })
      .limit(100),
    ctx.admin
      .from("pharmacists")
      .select(
        "id, full_name, qualification, upspc_reg_no, upspc_valid_upto, mobile_number, photo_url, is_primary, is_on_duty, shift_label, shift_timing"
      )
      .eq("tenant_id", ctx.tenantId)
      .eq("is_active", true)
      .order("is_on_duty", { ascending: false })
      .order("is_primary", { ascending: false }),
    ctx.admin
      .from("drug_licences")
      .select(
        "id, form_type, licence_number, expiry_date, verification_status, document_storage_path, created_at"
      )
      .eq("tenant_id", ctx.tenantId)
      .order("form_type"),
    ctx.admin
      .from("inventory_batches")
      .select("category")
      .eq("tenant_id", ctx.tenantId)
      .eq("is_expired_quarantined", false),
    ctx.admin
      .from("tenants")
      .select("logo_url")
      .eq("id", ctx.tenantId)
      .maybeSingle(),
  ]);

  let pharmacists = phWithShiftRes.data ?? [];
  if (phWithShiftRes.error) {
    // Graceful fallback if 0008_pharmacist_shifts.sql hasn't been applied yet
    const fallback = await ctx.admin
      .from("pharmacists")
      .select(
        "id, full_name, qualification, upspc_reg_no, upspc_valid_upto, mobile_number, photo_url, is_primary, is_on_duty"
      )
      .eq("tenant_id", ctx.tenantId)
      .eq("is_active", true)
      .order("is_on_duty", { ascending: false })
      .order("is_primary", { ascending: false });
    pharmacists = (fallback.data ?? []).map((p) => ({
      ...p,
      shift_label: "General Shift",
      shift_timing: "09:00 AM - 09:00 PM",
    }));
  }

  const invRows = invRes.data ?? [];
  const categories = new Set(invRows.map((r) => r.category).filter(Boolean));

  return NextResponse.json({
    logs: logsRes.data ?? [],
    pharmacists,
    licences: licRes.data ?? [],
    batchCount: invRows.length,
    categoryCount: categories.size,
    logoUrl: tenantRes.data?.logo_url ?? null,
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getTenantCtx();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    full_name?: string;
    qualification?: string;
    upspc_reg_no?: string;
    upspc_valid_upto?: string;
    mobile_number?: string;
    photo_url?: string | null;
    is_primary?: boolean;
    is_on_duty?: boolean;
    shift_label?: string;
    shift_timing?: string;
  } | null;

  if (!body?.full_name || !body?.upspc_reg_no || !body?.upspc_valid_upto || !body?.mobile_number) {
    return NextResponse.json({ error: "Missing required pharmacist fields." }, { status: 400 });
  }

  const normalizedRegNo = body.upspc_reg_no.trim().toUpperCase();

  // Anti-rented-licence check (Pharmacy Act Sec 42 & D&C Rules 64/65):
  // Block if this State Pharmacy Council registration is already active at any pharmacy.
  const { data: existingPh } = await ctx.admin
    .from("pharmacists")
    .select("id, tenant_id, full_name")
    .ilike("upspc_reg_no", normalizedRegNo)
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (existingPh?.id) {
    const isOtherStore = existingPh.tenant_id !== ctx.tenantId;
    if (isOtherStore) {
      await ctx.admin.from("compliance_audit_logs").insert({
        tenant_id: ctx.tenantId,
        event_type: "DUPLICATE_UPSPC_BLOCKED",
        metadata: { upspc_reg_no: normalizedRegNo, matched_tenant_id: existingPh.tenant_id },
      });
    }
    return NextResponse.json(
      {
        error: isOtherStore
          ? "This State Pharmacy Council registration is already active at another licensed pharmacy. Dual-store / rented pharmacist licences violate Section 42 of the Pharmacy Act, 1948."
          : "This State Pharmacy Council registration is already in your active roster.",
      },
      { status: 409 }
    );
  }

  const basePayload = {
    tenant_id: ctx.tenantId,
    full_name: body.full_name.trim(),
    qualification: body.qualification || "D.Pharm",
    upspc_reg_no: normalizedRegNo,
    upspc_valid_upto: body.upspc_valid_upto,
    mobile_number: body.mobile_number.trim(),
    photo_url: body.photo_url || null,
    is_primary: Boolean(body.is_primary),
    is_on_duty: body.is_on_duty ?? Boolean(body.is_primary),
    is_active: true,
  };

  const withShift = await ctx.admin
    .from("pharmacists")
    .insert({
      ...basePayload,
      shift_label: body.shift_label?.trim() || "General Shift",
      shift_timing: body.shift_timing?.trim() || "09:00 AM - 09:00 PM",
    })
    .select("id")
    .single();

  if (withShift.error) {
    const fallback = await ctx.admin
      .from("pharmacists")
      .insert(basePayload)
      .select("id")
      .single();
    if (fallback.error) {
      return NextResponse.json({ error: fallback.error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, id: fallback.data?.id });
  }

  return NextResponse.json({ ok: true, id: withShift.data?.id });
}

export async function PATCH(req: NextRequest) {
  const ctx = await getTenantCtx();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    pharmacistId?: string;
    is_on_duty?: boolean;
    photo_url?: string | null;
    shift_label?: string;
    shift_timing?: string;
  } | null;

  if (!body?.pharmacistId) {
    return NextResponse.json({ error: "pharmacistId is required." }, { status: 400 });
  }

  const updateFields: Record<string, unknown> = {};
  if (typeof body.is_on_duty === "boolean") updateFields.is_on_duty = body.is_on_duty;
  if (body.photo_url !== undefined) updateFields.photo_url = body.photo_url;
  if (body.shift_label !== undefined) updateFields.shift_label = body.shift_label.trim();
  if (body.shift_timing !== undefined) updateFields.shift_timing = body.shift_timing.trim();

  if (Object.keys(updateFields).length === 0) {
    return NextResponse.json({ error: "No fields to update." }, { status: 400 });
  }

  const { error } = await ctx.admin
    .from("pharmacists")
    .update(updateFields)
    .eq("id", body.pharmacistId)
    .eq("tenant_id", ctx.tenantId);

  if (error) {
    // Fallback without shift columns if 0008 hasn't been applied
    delete updateFields.shift_label;
    delete updateFields.shift_timing;
    if (Object.keys(updateFields).length > 0) {
      const retry = await ctx.admin
        .from("pharmacists")
        .update(updateFields)
        .eq("id", body.pharmacistId)
        .eq("tenant_id", ctx.tenantId);
      if (retry.error) {
        return NextResponse.json({ error: retry.error.message }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const ctx = await getTenantCtx();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { pharmacistId?: string } | null;
  if (!body?.pharmacistId) {
    return NextResponse.json({ error: "pharmacistId is required." }, { status: 400 });
  }

  const { error } = await ctx.admin
    .from("pharmacists")
    .update({ is_active: false, is_on_duty: false })
    .eq("id", body.pharmacistId)
    .eq("tenant_id", ctx.tenantId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
