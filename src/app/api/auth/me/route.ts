import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ user: null, tenant: null }, { status: 200 });
  }

  const admin = createServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ user, tenant: null }, { status: 200 });
  }

  const { data: profile } = await admin
    .from("user_profiles")
    .select("tenant_id, role, full_name")
    .eq("user_id", user.id)
    .maybeSingle();

  let tenant = null;
  if (profile?.tenant_id) {
    const { data: tRow } = await admin
      .from("tenants")
      .select(
        "id, slug, display_name_en, display_name_hi, pharmacy_type, state_code, district_code, last_stock_updated_at, compliance_state"
      )
      .eq("id", profile.tenant_id)
      .maybeSingle();
    tenant = tRow ?? null;
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      role: profile?.role === "super_admin" ? "super_admin" : user.role,
      fullName: profile?.full_name || user.fullName,
    },
    tenant,
  });
}
