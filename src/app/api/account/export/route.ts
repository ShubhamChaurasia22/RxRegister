import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createServiceRoleClient();
  if (!admin) return NextResponse.json({ error: "Service unavailable" }, { status: 500 });

  const { data: profile } = await admin
    .from("user_profiles")
    .select("tenant_id, full_name, role, created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  const tenantId = profile?.tenant_id ?? null;

  const [tenantRes, licencesRes, pharmacistsRes, consentsRes] = tenantId
    ? await Promise.all([
        admin.from("tenants").select("*").eq("id", tenantId).maybeSingle(),
        admin
          .from("drug_licences")
          .select("id, form_type, licence_number, licence_holder_name, issue_date, expiry_date, verification_status, created_at")
          .eq("tenant_id", tenantId),
        admin
          .from("pharmacists")
          .select("id, full_name, qualification, upspc_reg_no, upspc_valid_upto, is_primary, is_on_duty, is_active, created_at")
          .eq("tenant_id", tenantId),
        admin
          .from("consent_records")
          .select("id, purpose, signatory_name, consent_text_version, accepted_at")
          .eq("tenant_id", tenantId),
      ])
    : [{ data: null }, { data: [] }, { data: [] }, { data: [] }];

  const payload = {
    exported_at: new Date().toISOString(),
    dpdp_act_2023_notice: "Data Principal Right of Access & Portability Export",
    account: {
      id: user.id,
      email: user.email,
      role: user.role,
      full_name: profile?.full_name ?? null,
    },
    tenant: tenantRes.data ?? null,
    licences: licencesRes.data ?? [],
    pharmacists: pharmacistsRes.data ?? [],
    consent_records: consentsRes.data ?? [],
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="rxregister-dpdp-export-${tenantId ?? "account"}.json"`,
    },
  });
}
