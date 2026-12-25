import type { SupabaseClient } from "@supabase/supabase-js";

export interface KycAutoCheckResult {
  licenceId: string;
  licenceNumber: string;
  formType: string;
  passed: boolean;
  recommendedStatus: "verified" | "pending" | "rejected" | "expired";
  checks: {
    formatValid: boolean;
    unexpired: boolean;
    uniqueAcrossPlatform: boolean;
    scanUploaded: boolean;
    signedConsentPresent: boolean;
    activePharmacistPresent: boolean;
  };
  reasons: string[];
}

export async function runAutomatedKycCheckForLicence(
  admin: SupabaseClient,
  licenceId: string
): Promise<KycAutoCheckResult | null> {
  const { data: lic } = await admin
    .from("drug_licences")
    .select("id, tenant_id, form_type, licence_number, issue_date, expiry_date, document_storage_path")
    .eq("id", licenceId)
    .maybeSingle();

  if (!lic) return null;

  const cleanNo = String(lic.licence_number || "").trim().toUpperCase();
  const formatValid = /^[A-Z0-9][A-Z0-9/-]{3,40}$/.test(cleanNo) && !cleanNo.includes("DECLARED");

  const todayStr = new Date().toISOString().slice(0, 10);
  const unexpired = Boolean(lic.expiry_date && lic.expiry_date > todayStr && (!lic.issue_date || lic.expiry_date > lic.issue_date));

  const [dupRes, consentRes, phRes] = await Promise.all([
    admin
      .from("drug_licences")
      .select("id, tenant_id")
      .ilike("licence_number", cleanNo)
      .neq("tenant_id", lic.tenant_id)
      .limit(1)
      .maybeSingle(),
    admin
      .from("consent_records")
      .select("id")
      .eq("tenant_id", lic.tenant_id)
      .limit(1)
      .maybeSingle(),
    admin
      .from("pharmacists")
      .select("id, upspc_valid_upto")
      .eq("tenant_id", lic.tenant_id)
      .eq("is_active", true)
      .limit(1)
      .maybeSingle(),
  ]);

  const uniqueAcrossPlatform = !dupRes.data?.id;
  const scanUploaded = Boolean(lic.document_storage_path);
  const signedConsentPresent = Boolean(consentRes.data?.id);
  const activePharmacistPresent = Boolean(
    phRes.data?.id && (!phRes.data.upspc_valid_upto || phRes.data.upspc_valid_upto > todayStr)
  );

  const reasons: string[] = [];
  if (!formatValid) reasons.push("Invalid or placeholder licence number format.");
  if (!unexpired) reasons.push("Licence is expired or expiry date is invalid.");
  if (!uniqueAcrossPlatform) reasons.push("Duplicate licence number already registered on another pharmacy.");
  if (!scanUploaded) reasons.push("Official licence scan not yet uploaded to private KYC vault.");
  if (!signedConsentPresent) reasons.push("Signed owner self-declaration consent record missing.");
  if (!activePharmacistPresent) reasons.push("No active, unexpired registered pharmacist found.");

  const passed =
    formatValid &&
    unexpired &&
    uniqueAcrossPlatform &&
    scanUploaded &&
    signedConsentPresent &&
    activePharmacistPresent;

  let recommendedStatus: KycAutoCheckResult["recommendedStatus"] = "pending";
  if (!unexpired) recommendedStatus = "expired";
  else if (!uniqueAcrossPlatform) recommendedStatus = "rejected";
  else if (passed) recommendedStatus = "verified";

  return {
    licenceId: lic.id,
    licenceNumber: cleanNo,
    formType: lic.form_type,
    passed,
    recommendedStatus,
    checks: {
      formatValid,
      unexpired,
      uniqueAcrossPlatform,
      scanUploaded,
      signedConsentPresent,
      activePharmacistPresent,
    },
    reasons,
  };
}
