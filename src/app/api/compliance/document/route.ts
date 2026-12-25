import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";
import { runAutomatedKycCheckForLicence } from "@/lib/kyc-automation";

const ALLOWED_DOC_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const ALLOWED_LOGO_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);
const MAX_DOC_BYTES = 5 * 1024 * 1024; // 5 MB
const PRIVATE_KYC_BUCKET = "private-kyc";
const PUBLIC_ASSETS_BUCKET = "public-assets";

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createServiceRoleClient();
  if (!admin) return NextResponse.json({ error: "Storage unavailable" }, { status: 500 });

  const kind = req.nextUrl.searchParams.get("kind") || "";
  if (!["form_20", "form_21", "form_20b"].includes(kind)) {
    return NextResponse.json({ error: "Invalid document kind." }, { status: 400 });
  }

  const { data: profile } = await admin
    .from("user_profiles")
    .select("tenant_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile?.tenant_id) {
    return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
  }

  const { data: lic } = await admin
    .from("drug_licences")
    .select("document_storage_path")
    .eq("tenant_id", profile.tenant_id)
    .eq("form_type", kind)
    .maybeSingle();

  if (!lic?.document_storage_path) {
    return NextResponse.json({ error: "Document not uploaded." }, { status: 404 });
  }

  // Support legacy public URLs gracefully, otherwise issue 60s signed URL from private-kyc
  if (lic.document_storage_path.startsWith("http")) {
    return NextResponse.json({ ok: true, signedUrl: lic.document_storage_path });
  }

  const { data: signed, error } = await admin.storage
    .from(PRIVATE_KYC_BUCKET)
    .createSignedUrl(lic.document_storage_path, 60);

  if (error || !signed?.signedUrl) {
    return NextResponse.json({ error: error?.message || "Could not sign URL." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, signedUrl: signed.signedUrl });
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createServiceRoleClient();
  if (!admin) return NextResponse.json({ error: "Storage unavailable" }, { status: 500 });

  const { data: profile } = await admin
    .from("user_profiles")
    .select("tenant_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile?.tenant_id) {
    return NextResponse.json({ error: "Complete pharmacy onboarding first." }, { status: 400 });
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file") as File | null;
  const kind = String(formData?.get("kind") || "");
  const licenceNumber = String(formData?.get("licenceNumber") || "").trim();
  const validUpto = String(formData?.get("validUpto") || "").trim();

  if (!file) {
    return NextResponse.json({ error: "No file selected." }, { status: 400 });
  }
  if (!["form_20", "form_21", "form_20b", "qr_standee_logo"].includes(kind)) {
    return NextResponse.json({ error: "Invalid document kind." }, { status: 400 });
  }

  const allowed = kind === "qr_standee_logo" ? ALLOWED_LOGO_TYPES : ALLOWED_DOC_TYPES;
  if (!allowed.has(file.type)) {
    return NextResponse.json(
      {
        error:
          kind === "qr_standee_logo"
            ? "Upload a PNG, JPG, WebP, or SVG logo."
            : "Upload PDF, JPG, PNG, or WebP files only.",
      },
      { status: 400 }
    );
  }
  if (file.size > MAX_DOC_BYTES) {
    return NextResponse.json({ error: "File must be under 5 MB." }, { status: 400 });
  }

  const ext = file.name.split(".").pop() || (file.type === "application/pdf" ? "pdf" : "png");
  const buffer = Buffer.from(await file.arrayBuffer());

  if (kind === "qr_standee_logo") {
    await admin.storage.createBucket(PUBLIC_ASSETS_BUCKET, { public: true }).catch(() => {});
    const storagePath = `${profile.tenant_id}/logo-${Date.now()}.${ext}`;
    const { error: upErr } = await admin.storage
      .from(PUBLIC_ASSETS_BUCKET)
      .upload(storagePath, buffer, { contentType: file.type, upsert: true });

    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 });

    const { data: pub } = admin.storage.from(PUBLIC_ASSETS_BUCKET).getPublicUrl(storagePath);
    const fileUrl = pub.publicUrl;

    const { error: tErr } = await admin
      .from("tenants")
      .update({ logo_url: fileUrl })
      .eq("id", profile.tenant_id);
    if (tErr) return NextResponse.json({ error: tErr.message }, { status: 500 });
    return NextResponse.json({ ok: true, kind, fileUrl, fileName: file.name });
  }

  // Sensitive Drug Licence scans go into the PRIVATE KYC bucket (never public!)
  await admin.storage.createBucket(PRIVATE_KYC_BUCKET, { public: false }).catch(() => {});
  const privatePath = `${profile.tenant_id}/docs/${kind}-${Date.now()}.${ext}`;

  const { error: upErr } = await admin.storage
    .from(PRIVATE_KYC_BUCKET)
    .upload(privatePath, buffer, { contentType: file.type, upsert: true });

  if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 });

  // Update or insert drug_licences row with private storage path
  const { data: existingLic } = await admin
    .from("drug_licences")
    .select("id")
    .eq("tenant_id", profile.tenant_id)
    .eq("form_type", kind)
    .maybeSingle();

  let targetLicenceId: string | null = existingLic?.id ?? null;

  if (existingLic?.id) {
    const updatePayload: Record<string, unknown> = {
      document_storage_path: privatePath,
    };
    if (licenceNumber) updatePayload.licence_number = licenceNumber;
    if (/^\d{4}-\d{2}-\d{2}$/.test(validUpto)) updatePayload.expiry_date = validUpto;
    const { error: lErr } = await admin
      .from("drug_licences")
      .update(updatePayload)
      .eq("id", existingLic.id);
    if (lErr) return NextResponse.json({ error: lErr.message }, { status: 500 });
  } else {
    const { data: tenantRow } = await admin
      .from("tenants")
      .select("firm_legal_name")
      .eq("id", profile.tenant_id)
      .maybeSingle();
    const today = new Date().toISOString().slice(0, 10);
    const future = `${new Date().getFullYear() + 5}-12-31`;
    const { data: insertedLic, error: insErr } = await admin
      .from("drug_licences")
      .insert({
        tenant_id: profile.tenant_id,
        form_type: kind,
        licence_number: licenceNumber || `${kind.toUpperCase()}-DECLARED`,
        licence_holder_name: tenantRow?.firm_legal_name || "Self-Declared",
        issue_date: today,
        expiry_date: /^\d{4}-\d{2}-\d{2}$/.test(validUpto) ? validUpto : future,
        document_storage_path: privatePath,
        verification_status: "pending",
      })
      .select("id")
      .single();
    if (insErr) return NextResponse.json({ error: insErr.message }, { status: 500 });
    targetLicenceId = insertedLic?.id ?? null;
  }

  // Run automated KYC pre-verification check immediately
  let autoCheck = null;
  if (targetLicenceId) {
    autoCheck = await runAutomatedKycCheckForLicence(admin, targetLicenceId);
    if (autoCheck) {
      await admin
        .from("drug_licences")
        .update({
          verification_status: autoCheck.recommendedStatus,
          rejection_reason: autoCheck.reasons.length > 0 ? autoCheck.reasons.join(" ") : null,
          verified_at: autoCheck.recommendedStatus === "verified" ? new Date().toISOString() : null,
        })
        .eq("id", targetLicenceId);
      await admin.from("compliance_audit_logs").insert({
        tenant_id: profile.tenant_id,
        event_type: autoCheck.passed ? "KYC_AUTO_VERIFIED" : "KYC_AUTO_FLAGGED",
        metadata: {
          licence_id: targetLicenceId,
          form_type: kind,
          recommended_status: autoCheck.recommendedStatus,
          reasons: autoCheck.reasons,
        },
      });
    }
  }

  return NextResponse.json({
    ok: true,
    kind,
    fileUrl: `/api/compliance/document?kind=${kind}`,
    fileName: file.name,
    autoCheck,
  });
}
