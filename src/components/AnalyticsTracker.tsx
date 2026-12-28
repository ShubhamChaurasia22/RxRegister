"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

let cachedVisitorId: string | null = null;
let fpPromise: Promise<string | null> | null = null;

async function getVisitorFingerprint(): Promise<string | null> {
  if (cachedVisitorId) return cachedVisitorId;
  if (!fpPromise) {
    fpPromise = import("@fingerprintjs/fingerprintjs")
      .then((m) => m.default.load())
      .then((fp) => fp.get())
      .then((res) => {
        cachedVisitorId = res.visitorId;
        return cachedVisitorId;
      })
      .catch(() => null);
  }
  return fpPromise;
}

export async function trackAnalyticsEvent(
  event: "pageview" | "qr_scan" | "whatsapp_click" | "call_click" | "medicine_search",
  path: string
) {
  try {
    const visitorId = await getVisitorFingerprint();
    const payload = JSON.stringify({
      event,
      path,
      visitorId,
      referrer: typeof document !== "undefined" ? document.referrer || null : null,
    });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/analytics/track",
        new Blob([payload], { type: "application/json" })
      );
    } else {
      await fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      });
    }
  } catch {
    // Non-blocking analytics
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastPathRef = useRef<string>("");

  useEffect(() => {
    if (!pathname || pathname === lastPathRef.current) return;
    // Skip internal admin/dashboard pages from public traffic counters
    if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) return;
    lastPathRef.current = pathname;

    // Defer fingerprinting until browser is idle so initial render CPU stays minimal
    const timer = window.setTimeout(() => {
      void trackAnalyticsEvent("pageview", pathname);
    }, 800);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
