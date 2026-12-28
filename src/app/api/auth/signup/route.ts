import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceRoleClient, getMissingServiceRoleVars } from "@/lib/supabase/server";
import { createServerSession, hashPassword } from "@/lib/server-auth";

const SignupSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  fullName: z.string().min(2, "Full name is required.").optional(),
});

/**
 * Hardened Pharmacy Client (owner) signup ONLY.
 * Super Admin accounts can NEVER be created via public signup.
 */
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

  const parsed = SignupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid signup details." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();

  const { data: existing } = await admin
    .from("app_users")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists. Please sign in." },
      { status: 409 }
    );
  }

  const passwordHash = hashPassword(parsed.data.password);
  const { data: created, error } = await admin
    .from("app_users")
    .insert({
      email,
      password_hash: passwordHash,
      role: "owner",
      full_name: (parsed.data.fullName || "").trim(),
    })
    .select("id, email, role, full_name")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: error?.message || "Could not create account." },
      { status: 500 }
    );
  }

  await createServerSession(created.id);

  return NextResponse.json({
    ok: true,
    user: {
      id: created.id,
      email: created.email,
      role: created.role,
      fullName: created.full_name,
    },
  });
}
