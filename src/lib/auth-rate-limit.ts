/**
 * Tracks email-sending attempts (signup confirmation & password reset) in
 * localStorage so users clearly see remaining attempts and exact reset time.
 * Default matches Supabase's strict built-in SMTP ceiling: 3 emails / hour.
 */

const STORAGE_KEY = "rxregister_email_quota_v2";
export const EMAIL_LIMIT_MAX = 3;
export const EMAIL_WINDOW_MS = 60 * 60 * 1000; // 1 hour

export function resetEmailQuota(): EmailQuotaState {
  const fresh = { used: 0, resetAt: Date.now() + EMAIL_WINDOW_MS };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem("rxregister_email_quota_v1");
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return fresh;
}

export interface EmailQuotaState {
  used: number;
  resetAt: number; // epoch ms
}

export function readEmailQuota(now = Date.now()): EmailQuotaState {
  if (typeof window === "undefined") {
    return { used: 0, resetAt: now + EMAIL_WINDOW_MS };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { used: 0, resetAt: now + EMAIL_WINDOW_MS };
    const parsed = JSON.parse(raw) as Partial<EmailQuotaState>;
    const resetAt = typeof parsed.resetAt === "number" ? parsed.resetAt : 0;
    const used = typeof parsed.used === "number" ? parsed.used : 0;
    if (now >= resetAt) {
      window.localStorage.removeItem(STORAGE_KEY);
      return { used: 0, resetAt: now + EMAIL_WINDOW_MS };
    }
    return { used: Math.min(EMAIL_LIMIT_MAX, Math.max(0, used)), resetAt };
  } catch {
    return { used: 0, resetAt: now + EMAIL_WINDOW_MS };
  }
}

export function recordEmailAttempt(now = Date.now()): EmailQuotaState {
  const current = readEmailQuota(now);
  const next: EmailQuotaState = {
    used: Math.min(EMAIL_LIMIT_MAX, current.used + 1),
    resetAt: current.used === 0 ? now + EMAIL_WINDOW_MS : current.resetAt,
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function markEmailQuotaExhausted(now = Date.now()): EmailQuotaState {
  const current = readEmailQuota(now);
  const next: EmailQuotaState = {
    used: EMAIL_LIMIT_MAX,
    resetAt: current.used > 0 ? current.resetAt : now + EMAIL_WINDOW_MS,
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function formatResetCountdown(resetAt: number, now = Date.now()): string {
  const diffMs = Math.max(0, resetAt - now);
  const mins = Math.max(1, Math.ceil(diffMs / 60000));
  const timeStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(resetAt));
  return `${mins} min (at ${timeStr} IST)`;
}

export function isRateLimitError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("rate limit") ||
    lower.includes("exceeded") ||
    lower.includes("too many requests") ||
    lower.includes("429")
  );
}
