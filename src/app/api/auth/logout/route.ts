import { NextResponse } from "next/server";
import { destroyServerSession } from "@/lib/server-auth";

export async function POST() {
  await destroyServerSession();
  return NextResponse.json({ ok: true });
}
