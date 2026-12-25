import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { sendSupportEmail } from "@/lib/mailer";

const ContactSchema = z.object({
  inquiryType: z.enum(["retail", "hospital", "compliance", "custom_domain", "report_misuse"]),
  name: z.string().min(2).max(120),
  phone: z.string().min(8).max(20),
  email: z.string().email().optional().or(z.literal("")),
  pharmacy: z.string().max(160).optional(),
  reportSlug: z.string().max(80).optional(),
  message: z.string().min(10).max(2000),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check all fields." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const admin = createServiceRoleClient();
  let loggedToDb = false;

  if (admin) {
    // Attach to reported/first active tenant or platform log if available
    let targetTenantId: string | null = null;
    if (data.reportSlug) {
      const { data: t } = await admin
        .from("tenants")
        .select("id")
        .eq("slug", data.reportSlug)
        .maybeSingle();
      targetTenantId = t?.id ?? null;
    }
    if (!targetTenantId) {
      const { data: anyTenant } = await admin
        .from("tenants")
        .select("id")
        .limit(1)
        .maybeSingle();
      targetTenantId = anyTenant?.id ?? null;
    }

    if (targetTenantId) {
      const { error } = await admin.from("compliance_audit_logs").insert({
        tenant_id: targetTenantId,
        event_type: data.inquiryType === "report_misuse" ? "REPORT_MISUSE" : "SUPPORT_INQUIRY",
        metadata: {
          inquiry_type: data.inquiryType,
          name: data.name.trim(),
          phone: data.phone.trim(),
          email: data.email?.trim() || null,
          pharmacy: data.pharmacy?.trim() || null,
          report_slug: data.reportSlug?.trim() || null,
          message: data.message.trim(),
          status: "new",
        },
      });
      if (!error) loggedToDb = true;
    }
  }

  const mailResult = await sendSupportEmail({
    subject: `[BYOP ${data.inquiryType.toUpperCase()}] Inquiry from ${data.name}`,
    replyTo: data.email || null,
    text: [
      `Type: ${data.inquiryType}`,
      `Name: ${data.name}`,
      `Phone: ${data.phone}`,
      `Email: ${data.email || "N/A"}`,
      `Pharmacy: ${data.pharmacy || "N/A"}`,
      data.reportSlug ? `Reported Slug: ${data.reportSlug}` : null,
      `Message:\n${data.message}`,
    ]
      .filter(Boolean)
      .join("\n"),
  });

  return NextResponse.json({
    ok: true,
    loggedToDb,
    emailDelivered: mailResult.delivered,
    provider: mailResult.provider,
  });
}
