import { NextResponse } from "next/server";
import { withAuth } from "@workos-inc/authkit-nextjs";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSuperAdminEmail } from "@/lib/super-admin";

/**
 * Returns whether the current authenticated caller is a Super Admin.
 * Never exposes SUPER_ADMIN_EMAILS to the browser.
 */
export async function GET() {
  try {
    const workos = await withAuth();
    if (workos?.user?.email && isSuperAdminEmail(workos.user.email)) {
      return NextResponse.json({
        isSuperAdmin: true,
        source: "env_allowlist",
        email: workos.user.email,
      });
    }
  } catch {
    // WorkOS session absent; fall back to Supabase auth check
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      if (isSuperAdminEmail(user.email)) {
        return NextResponse.json({
          isSuperAdmin: true,
          source: "env_allowlist",
          email: user.email,
        });
      }
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile?.role === "super_admin") {
        return NextResponse.json({
          isSuperAdmin: true,
          source: "db_role",
          email: user.email ?? null,
        });
      }
    }
  } catch {
    // Supabase unconfigured or table not migrated
  }

  return NextResponse.json({ isSuperAdmin: false, source: null, email: null });
}
