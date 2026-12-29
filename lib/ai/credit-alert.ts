import "server-only";
import { emailConfigured, sendEmail } from "@/lib/email/resend";
import { adminAlertRecipients, escapeHtml } from "@/lib/email/admin-recipients";
import { AiProviderError } from "./types";

/** Don't send the same alert more often than this (per server instance). */
const ALERT_EVERY_MS = 60 * 60 * 1000;
let lastSentAt = 0;

export function isOutOfCredit(e: unknown): e is AiProviderError {
  return e instanceof AiProviderError && e.reason === "out_of_credit";
}

/**
 * Email the owner that the AI account has run out of credit, so they can top it up before more
 * learners notice. Sent at most once an hour per server instance; never throws.
 *
 * @param error the provider's message, which says where to top up
 * @param where what the learner was doing, e.g. "asking a question about a lesson page"
 */
export async function alertOutOfCredit(error: AiProviderError, where: string): Promise<void> {
  try {
    const now = Date.now();
    if (now - lastSentAt < ALERT_EVERY_MS) return;
    if (!emailConfigured()) {
      console.error("credit alert: email isn't set up, so nobody was told the AI is out of credit");
      return;
    }
    lastSentAt = now;
    const to = await adminAlertRecipients("AI_ALERT_EMAIL");
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? "SmartTutor";
    const text = `SmartTutor's AI has run out of credit, so it can't answer right now.

It failed while a learner was ${where}.

The AI said: ${error.message}

Until it's topped up, "Ask a question", test marking and lesson drafting won't work. Learners see a message saying the tutor is taking a short break.

${site}`;
    const html = `<p><strong>SmartTutor's AI has run out of credit</strong>, so it can't answer right now.</p>
<p>It failed while a learner was ${escapeHtml(where)}.</p>
<p>The AI said: ${escapeHtml(error.message)}</p>
<p>Until it's topped up, "Ask a question", test marking and lesson drafting won't work. Learners see a message saying the tutor is taking a short break.</p>`;
    for (const address of to) {
      const sent = await sendEmail({ to: address, subject: "SmartTutor: the AI is out of credit", text, html });
      if (!sent.ok) console.error("credit alert: send failed", sent.error);
    }
    if (to.length === 0) console.error("credit alert: no admin email to send to");
  } catch (e) {
    console.error("credit alert failed", e);
  }
}

