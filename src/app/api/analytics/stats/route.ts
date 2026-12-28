import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/server-auth";

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createServiceRoleClient();
  if (!admin) return NextResponse.json({ error: "Service unavailable" }, { status: 500 });

  const scope = req.nextUrl.searchParams.get("scope");
  const isPlatform = scope === "platform" && user.role === "super_admin";

  let query = admin
    .from("compliance_audit_logs")
    .select("metadata, created_at")
    .eq("event_type", "ANALYTICS_EVENT")
    .order("created_at", { ascending: false })
    .limit(500);

  if (!isPlatform) {
    const { data: profile } = await admin
      .from("user_profiles")
      .select("tenant_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!profile?.tenant_id) {
      return NextResponse.json({
        totalViews: 0,
        uniqueVisitors: 0,
        qrScans: 0,
        whatsappClicks: 0,
        topPaths: [],
      });
    }
    query = query.eq("tenant_id", profile.tenant_id);
  }

  const { data: rows } = await query;
  const visitors = new Set<string>();
  const pathCounts = new Map<string, number>();
  let totalViews = 0;
  let qrScans = 0;
  let whatsappClicks = 0;

  for (const r of rows ?? []) {
    const m = (r.metadata ?? {}) as {
      event?: string;
      path?: string;
      visitor_hash?: string;
    };
    if (m.visitor_hash) visitors.add(m.visitor_hash);
    if (m.event === "pageview") totalViews++;
    else if (m.event === "qr_scan") qrScans++;
    else if (m.event === "whatsapp_click" || m.event === "call_click") whatsappClicks++;

    if (m.path) {
      pathCounts.set(m.path, (pathCounts.get(m.path) ?? 0) + 1);
    }
  }

  const topPaths = Array.from(pathCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([path, count]) => ({ path, count }));

  return NextResponse.json({
    totalViews,
    uniqueVisitors: visitors.size,
    qrScans,
    whatsappClicks,
    topPaths,
  });
}
