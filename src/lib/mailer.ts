/**
 * Free-tier email notification helper for BYOP (Bring Your Own Pharmacy).
 * Supports Resend (free 3,000/mo), Web3Forms (free unlimited), or custom webhook.
 * Every inquiry is also persisted in Supabase so Super Admin never misses a message.
 */

export async function sendSupportEmail(params: {
  subject: string;
  replyTo?: string | null;
  text: string;
}): Promise<{ delivered: boolean; provider: string }> {
  const adminEmail =
    process.env.ADMIN_INBOX_EMAIL ||
    process.env.SUPER_ADMIN_EMAILS?.split(",")[0]?.trim() ||
    "support@byop.in";

  // 1. Resend free tier
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "BYOP Alerts <onboarding@resend.dev>",
          to: [adminEmail],
          reply_to: params.replyTo || undefined,
          subject: params.subject,
          text: params.text,
        }),
      });
      if (res.ok) return { delivered: true, provider: "resend" };
    } catch {
      // Fall through
    }
  }

  // 2. Web3Forms free tier (zero SMTP server needed)
  const web3Key = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3Key) {
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: web3Key,
          subject: params.subject,
          from_name: "BYOP Contact & Alerts",
          replyto: params.replyTo || adminEmail,
          message: params.text,
        }),
      });
      if (res.ok) return { delivered: true, provider: "web3forms" };
    } catch {
      // Fall through
    }
  }

  // 3. Optional Webhook (e.g., Formspree / Make / n8n / Slack)
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: adminEmail,
          subject: params.subject,
          text: params.text,
          replyTo: params.replyTo || null,
        }),
      });
      if (res.ok) return { delivered: true, provider: "webhook" };
    } catch {
      // Fall through
    }
  }

  return { delivered: false, provider: "super_admin_inbox_only" };
}
