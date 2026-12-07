import "server-only";

export type EmailMessage = { to: string; subject: string; html: string; text: string; headers?: Record<string, string> };

/** True when the weekly email can be sent: RESEND_API_KEY and EMAIL_FROM are set. */
export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

/** Sends one email through Resend's HTTP API. */
export async function sendEmail(message: EmailMessage): Promise<{ ok: true } | { ok: false; error: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return { ok: false, error: "Email is not set up (RESEND_API_KEY and EMAIL_FROM)." };
  const res = await fetch(`${process.env.RESEND_API_URL ?? "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [message.to], subject: message.subject, html: message.html, text: message.text, headers: message.headers }),
  });
  if (res.ok) return { ok: true };
  const body = await res.text().catch(() => "");
  return { ok: false, error: `Resend ${res.status}: ${body.slice(0, 200)}` };
}
