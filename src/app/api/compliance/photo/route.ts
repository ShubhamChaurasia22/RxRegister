import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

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
  const pharmacistId = String(formData?.get("pharmacistId") || "");

  if (!file || !ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: "Upload a JPG, PNG, or WebP photo." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Photo must be under 2 MB." }, { status: 400 });
  }

  await admin.storage.createBucket("public-assets", { public: true }).catch(() => {});

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${profile.tenant_id}/pharmacist-${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: upErr } = await admin.storage
    .from("public-assets")
    .upload(path, buffer, { contentType: file.type, upsert: true });

  if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 });

  const { data: pub } = admin.storage.from("public-assets").getPublicUrl(path);
  const photoUrl = pub.publicUrl;

  if (pharmacistId) {
    await admin
      .from("pharmacists")
      .update({ photo_url: photoUrl })
      .eq("id", pharmacistId)
      .eq("tenant_id", profile.tenant_id);
  }

  return NextResponse.json({ ok: true, photoUrl });
}
