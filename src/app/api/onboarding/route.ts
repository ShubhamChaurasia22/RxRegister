import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";
import { normalizeSlug } from "@/lib/pricing";
import { DEFAULT_SITE_CONFIG } from "@/lib/themes";

const onboardingSchema = z.object({
  firm_legal_name: z.string().min(2).max(160),
  display_name_en: z.string().min(2).max(120),
  display_name_hi: z.string().max(120).optional().nullable(),
  pharmacy_type: z.enum(["retail", "hospital"]),
  state_code: z.string().min(2).max(4).default("UP"),
  slug: z.string().min(3).max(64),
  premises_address: z.string().min(5).max(300),
  district_code: z.string().min(2).max(64),
  pincode: z.string().regex(/^[0-9]{6}$/, "PIN code must be 6 digits"),
  contact_phone: z.string().regex(/^[0-9+ -]{10,15}$/, "Enter a valid phone number"),
  contact_email: z.string().email().optional().nullable(),
  whatsapp_number: z.string().max(15).optional().nullable(),
  enable_whatsapp_inquiry: z.boolean().default(true),
  operating_hours: z.string().min(2).max(120).default("Mon-Sat: 09:00-22:00"),
  form_20_number: z.string().min(3).max(64),
  form_20_expiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  form_21_number: z.string().max(64).optional().nullable(),
  form_21_expiry: z.string().optional().nullable(),
  pharmacist_name: z.string().min(2).max(120),
  pharmacist_qualification: z.string().min(2).max(32),
  upspc_reg_no: z.string().min(3).max(50),
  upspc_valid_upto: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pharmacist_mobile: z.string().regex(/^[0-9+ -]{10,15}$/),
  signatory_name: z.string().min(2, "Signatory full name is required.").max(120),
  signature_data_url: z.string().startsWith("data:image/png;base64,", "Draw your digital signature before publishing."),
  consent_accepted: z.literal(true, { errorMap: () => ({ message: "Accept the self-declaration to proceed." }) }),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const cleanSlug = normalizeSlug(data.slug);
  if (cleanSlug.length < 3) {
    return NextResponse.json({ error: "Slug must be at least 3 URL-safe characters." }, { status: 400 });
  }

  const authedUser = await getAuthenticatedUser();
  if (!authedUser) {
    return NextResponse.json({ error: "Sign in first to register your pharmacy." }, { status: 401 });
  }

  const user = { id: authedUser.id };

  const admin = createServiceRoleClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Server Supabase service role key is missing." },
      { status: 503 }
    );
  }

  // Check if slug is already taken
  const { data: existingSlug } = await admin
    .from("tenants")
    .select("id")
    .eq("slug", cleanSlug)
    .maybeSingle();

  if (existingSlug) {
    return NextResponse.json(
      { error: `URL slug "${cleanSlug}" is already registered. Pick another slug.` },
      { status: 409 }
    );
  }

  // Anti-rented pharmacist check: flag/block duplicate UPSPC across UP
  const normalizedUpspc = data.upspc_reg_no.trim().toUpperCase();
  const { data: dupPharmacist } = await admin
    .from("pharmacists")
    .select("id, tenant_id")
    .ilike("upspc_reg_no", normalizedUpspc)
    .eq("is_active", true)
    .limit(1);

  if (dupPharmacist && dupPharmacist.length > 0) {
    return NextResponse.json(
      {
        error: `UPSPC registration number ${normalizedUpspc} is already active at another pharmacy on this platform. Contact support if this is a transfer.`,
        code: "DUPLICATE_UPSPC",
      },
      { status: 409 }
    );
  }

  // Create organization -> tenant -> user_profile -> licences -> pharmacist -> audit log
  const { data: org, error: orgErr } = await admin
    .from("organizations")
    .insert({ legal_name: data.firm_legal_name, owner_user_id: user.id })
    .select("id")
    .single();

  if (orgErr || !org) {
    return NextResponse.json({ error: orgErr?.message ?? "Failed to create organization" }, { status: 500 });
  }

  const { data: tenant, error: tenantErr } = await admin
    .from("tenants")
    .insert({
      organization_id: org.id,
      firm_legal_name: data.firm_legal_name,
      display_name_en: data.display_name_en,
      display_name_hi: data.display_name_hi || null,
      pharmacy_type: data.pharmacy_type,
      state_code: data.state_code.toUpperCase(),
      slug: cleanSlug,
      premises_address: data.premises_address,
      district_code: data.district_code,
      pincode: data.pincode,
      contact_phone: data.contact_phone,
      contact_email: data.contact_email || null,
      whatsapp_number: data.whatsapp_number || data.contact_phone,
      enable_whatsapp_inquiry: data.enable_whatsapp_inquiry,
      operating_hours: data.operating_hours,
      plan_tier: data.pharmacy_type === "hospital" ? "hospital" : "free",
      site_config: DEFAULT_SITE_CONFIG,
    })
    .select("id, slug, pharmacy_type")
    .single();

  if (tenantErr || !tenant) {
    return NextResponse.json({ error: tenantErr?.message ?? "Failed to create pharmacy" }, { status: 500 });
  }

  await admin.from("user_profiles").upsert({
    user_id: user.id,
    tenant_id: tenant.id,
    role: "owner",
    full_name: data.pharmacist_name,
    phone: data.contact_phone,
  });

  const today = new Date().toISOString().slice(0, 10);
  const licenceRows = [
    {
      tenant_id: tenant.id,
      form_type: "form_20",
      licence_number: data.form_20_number.trim().toUpperCase(),
      licence_holder_name: data.firm_legal_name,
      issue_date: today,
      expiry_date: data.form_20_expiry,
      verification_status: "pending",
    },
  ];
  if (data.form_21_number && data.form_21_expiry) {
    licenceRows.push({
      tenant_id: tenant.id,
      form_type: "form_21",
      licence_number: data.form_21_number.trim().toUpperCase(),
      licence_holder_name: data.firm_legal_name,
      issue_date: today,
      expiry_date: data.form_21_expiry,
      verification_status: "pending",
    });
  }

  await admin.from("drug_licences").insert(licenceRows);

  await admin.from("pharmacists").insert({
    tenant_id: tenant.id,
    full_name: data.pharmacist_name.trim(),
    qualification: data.pharmacist_qualification.trim(),
    upspc_reg_no: normalizedUpspc,
    upspc_valid_upto: data.upspc_valid_upto,
    mobile_number: data.pharmacist_mobile.trim(),
    is_primary: true,
    is_on_duty: true,
    is_active: true,
  });

  const ipAddress =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const userAgent = req.headers.get("user-agent") || "unknown";
  const declarationText =
    "I hereby declare that I am the authorized proprietor / partner / director or appointed registered pharmacist of this pharmacy. All Drug Licence numbers (Form 20/21), Pharmacist Registration details, and medicine stock/pricing records submitted are authentic, and I assume full statutory responsibility under the Drugs and Cosmetics Act, 1940 and Indian IT Act / DPDP Act, 2023.";
  const signatureSha256 = crypto
    .createHash("sha256")
    .update(`${tenant.id}:${user.id}:${data.signatory_name}:${data.signature_data_url}`)
    .digest("hex");

  await admin.from("consent_records").insert({
    tenant_id: tenant.id,
    user_id: user.id,
    signatory_name: data.signatory_name.trim(),
    declaration_text: declarationText,
    signature_data_url: data.signature_data_url,
    signature_sha256: signatureSha256,
    ip_address: ipAddress,
    user_agent: userAgent,
  });

  await admin.from("compliance_audit_logs").insert({
    tenant_id: tenant.id,
    event_type: "TENANT_ONBOARDED",
    actor_user_id: user.id,
    metadata: {
      pharmacy_type: data.pharmacy_type,
      slug: tenant.slug,
      upspc_reg_no: normalizedUpspc,
      signature_sha256: signatureSha256,
    },
  });

  return NextResponse.json(
    { ok: true, tenant_id: tenant.id, slug: tenant.slug },
    { status: 201 }
  );
}
