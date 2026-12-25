import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/server-auth";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ isSuperAdmin: false, email: null });
  }
  return NextResponse.json({
    isSuperAdmin: user.role === "super_admin",
    email: user.email,
  });
}
