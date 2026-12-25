import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";

/**
 * 1-click DPDP Act 2023 & CCPA-compliant storefront deactivation & erasure request.
 * Prevents subscription/retention traps by immediately taking the public storefront offline.
 */
export async function POST() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createServiceRoleClient();
  if (!admin) return NextResponse.json({ error: "Service unavailable" }, { status: 500 });

  const { data: profile } = await admin
    .from("user_profiles")
    .select("tenant_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile?.tenant_id) {
    return NextResponse.json({ error: "No active pharmacy found." }, { status: 404 });
  }

  const { error } = await admin
    .from("tenants")
    .update({ is_public_active: false })
    .eq("id", profile.tenant_id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await admin.from("compliance_audit_logs").insert({
    tenant_id: profile.tenant_id,
    event_type: "DPDP_DEACTIVATION_REQUESTED",
    metadata: { requested_by: user.id, requested_at: new Date().toISOString() },
  });

  return NextResponse.json({
    ok: true,
    message:
      "Your public storefront has been deactivated immediately. Statutory audit records are retained only as required by law.",
  });
}
