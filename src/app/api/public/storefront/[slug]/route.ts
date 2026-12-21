import { NextResponse } from "next/server";
import { fetchPublicStorefront } from "@/lib/storefront-data";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
    return NextResponse.json({ error: "Invalid branch slug" }, { status: 400 });
  }

  const result = await fetchPublicStorefront(slug);
  if (!result.payload) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }

  return NextResponse.json(
    {
      source: result.source,
      ...result.payload,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300",
      },
    }
  );
}
