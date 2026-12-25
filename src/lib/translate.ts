/**
 * Free Translation Service (Zero API Key Required)
 * Primary: Google Translate Free GTX Endpoint (supports en -> hi, mr, gu, bn, ta, te, kn, ml, pa, or)
 * Secondary: MyMemory Free Translation API
 * Optional Self-Hosted Fallback: LIBRETRANSLATE_URL
 */

const memoryCache = new Map<string, string>();

export async function translateTextFree(params: {
  text: string;
  source?: string;
  target: string;
}): Promise<string> {
  const clean = params.text.trim();
  const source = (params.source || "en").toLowerCase();
  const target = params.target.toLowerCase();

  if (!clean || source === target) return clean;

  const cacheKey = `${source}:${target}:${clean}`;
  const cached = memoryCache.get(cacheKey);
  if (cached) return cached;

  // 1. Google Translate Free GTX Endpoint (no API key required)
  try {
    const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      source
    )}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(clean.slice(0, 500))}`;
    const res = await fetch(gtxUrl, { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as unknown[];
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const joined = (data[0] as unknown[])
          .map((seg) => (Array.isArray(seg) ? String(seg[0] ?? "") : ""))
          .join("")
          .trim();
        if (joined) {
          memoryCache.set(cacheKey, joined);
          return joined;
        }
      }
    }
  } catch {
    // Fall through to self-hosted or MyMemory
  }

  // 2. Optional self-hosted LibreTranslate
  const libreUrl = process.env.LIBRETRANSLATE_URL?.replace(/\/$/, "");
  if (libreUrl) {
    try {
      const res = await fetch(`${libreUrl}/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: clean, source, target, format: "text" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { translatedText?: string };
        if (data.translatedText) {
          memoryCache.set(cacheKey, data.translatedText);
          return data.translatedText;
        }
      }
    } catch {
      // Fall through to MyMemory
    }
  }

  // 3. MyMemory Free API (no API key needed)
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      clean.slice(0, 500)
    )}&langpair=${encodeURIComponent(`${source}|${target}`)}`;
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (res.ok) {
      const data = (await res.json()) as {
        responseStatus?: number;
        responseData?: { translatedText?: string };
      };
      const translated = data?.responseData?.translatedText?.trim();
      if (translated && data.responseStatus === 200) {
        memoryCache.set(cacheKey, translated);
        return translated;
      }
    }
  } catch {
    // Graceful fallback to original text
  }

  return clean;
}
