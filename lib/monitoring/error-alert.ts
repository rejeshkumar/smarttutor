import "server-only";
import { adminAlertRecipients, escapeHtml } from "@/lib/email/admin-recipients";
import { emailConfigured, sendEmail } from "@/lib/email/resend";
import { alertEmail, isControlFlow, type ErrorReport } from "./report";

/** At most one alert email per server instance in this window; later errors are counted. */
const ALERT_EVERY_MS = 15 * 60 * 1000;
let lastSentAt = 0;
let suppressed = 0;

/**
 * Called from instrumentation.ts for every server error. Writes one JSON log line (searchable in
 * Vercel > Logs) and emails the admins, or ERROR_ALERT_EMAIL, at most every 15 minutes.
 * Set ERROR_ALERTS=off to stop the emails. Never throws.
 */
export async function reportServerError(report: ErrorReport): Promise<void> {
  try {
    if (isControlFlow(report)) return;
    console.error(JSON.stringify({ type: "server_error", ...report }));
    if (process.env.ERROR_ALERTS === "off" || process.env.VERCEL_ENV === "preview" || !emailConfigured()) return;

    const now = Date.now();
    if (now - lastSentAt < ALERT_EVERY_MS) {
      suppressed += 1;
      return;
    }
    const alsoSince = suppressed;
    lastSentAt = now;
    suppressed = 0;

    const to = await adminAlertRecipients("ERROR_ALERT_EMAIL");
    const { subject, text } = alertEmail(report, alsoSince, process.env.NEXT_PUBLIC_SITE_URL ?? "");
    const html = `<pre style="white-space:pre-wrap;font-family:ui-monospace,monospace">${escapeHtml(text)}</pre>`;
    for (const address of to) {
      const sent = await sendEmail({ to: address, subject, text, html });
      if (!sent.ok) console.error("error alert: send failed", sent.error);
    }
  } catch (e) {
    console.error("error alert failed", e);
  }
}
