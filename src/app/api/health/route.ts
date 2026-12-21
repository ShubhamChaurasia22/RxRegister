import { NextResponse } from "next/server";
import { createAnonSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const anon = createAnonSupabaseClient();
  if (!anon) {
    return NextResponse.json({
      ok: true,
      supabase_configured: false,
      schema_ready: false,
      message: "Supabase env variables are missing.",
    });
  }

  try {
    const { error } = await anon.from("up_districts").select("code").limit(1);
    if (error) {
      return NextResponse.json({
        ok: true,
        supabase_configured: true,
        schema_ready: false,
        message: "Connected to Supabase, run migrations in supabase/migrations to initialize schema.",
      });
    }
    return NextResponse.json({
      ok: true,
      supabase_configured: true,
      schema_ready: true,
    });
  } catch {
    return NextResponse.json({
      ok: false,
      supabase_configured: true,
      schema_ready: false,
      message: "Unable to reach Supabase endpoint.",
    });
  }
}
