import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceRoleClient, getMissingServiceRoleVars } from "@/lib/supabase/server";
import { createServerSession, verifyPassword } from "@/lib/server-auth";
import { isSuperAdminEmail } from "@/lib/super-admin";

const LoginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(req: NextRequest) {
  const admin = createServiceRoleClient();
  if (!admin) {
    const missing = getMissingServiceRoleVars();
    return NextResponse.json(
      {
        error: `Server database configuration is missing (${missing.join(", ")}). Add them to Vercel Production Environment Variables and redeploy.`,
      },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid login details." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const { data: userRow } = await admin
    .from("app_users")
    .select("id, email, password_hash, role, full_name")
    .eq("email", email)
    .maybeSingle();

  if (!userRow || !verifyPassword(parsed.data.password, userRow.password_hash)) {
    return NextResponse.json(
      { error: "Incorrect email or password." },
      { status: 401 }
    );
  }

  await createServerSession(userRow.id);

  const effectiveRole = isSuperAdminEmail(userRow.email)
    ? "super_admin"
    : userRow.role;

  return NextResponse.json({
    ok: true,
    user: {
      id: userRow.id,
      email: userRow.email,
      role: effectiveRole,
      fullName: userRow.full_name,
    },
  });
}
