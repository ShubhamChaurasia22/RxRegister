import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { translateTextFree } from "@/lib/translate";

const TranslateSchema = z.object({
  texts: z.array(z.string().max(500)).min(1).max(12),
  source: z.string().min(2).max(8).default("en"),
  target: z.string().min(2).max(8),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = TranslateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid translation request" },
      { status: 400 }
    );
  }

  const { texts, source, target } = parsed.data;
  const translations = await Promise.all(
    texts.map((text) => translateTextFree({ text, source, target }))
  );

  return NextResponse.json({ ok: true, source, target, translations });
}
