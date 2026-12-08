const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The reminder email a parent gets when an admin nudges their child. Pure, so it is unit-tested. */
export function renderNudgeEmail(input: {
  parentName: string;
  childName: string;
  message: string;
  siteUrl: string;
  unsubscribeUrl: string;
}): { subject: string; html: string; text: string } {
  const first = input.childName.trim().split(/\s+/)[0] || input.childName;
  const subject = `A quick note about ${first}`;
  const text = [
    `Hello ${input.parentName},`,
    "",
    input.message,
    "",
    `See ${first}'s progress: ${input.siteUrl}/parent`,
    "",
    `Sent by the SmartTutor team. You get these only when ${first} seems stuck, at most once every 3 days.`,
    `Stop these reminders: ${input.unsubscribeUrl}`,
  ].join("\n");

  const html = `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;padding:24px">
<tr><td style="font-size:16px;font-weight:700;color:#1d4ed8">SmartTutor</td></tr>
<tr><td style="padding-top:12px;font-size:15px;color:#0f172a">Hello ${esc(input.parentName)},</td></tr>
<tr><td style="padding-top:12px;font-size:15px;line-height:1.6;color:#334155;white-space:pre-line">${esc(input.message)}</td></tr>
<tr><td style="padding-top:20px"><a href="${esc(input.siteUrl)}/parent" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:600">See ${esc(first)}'s progress</a></td></tr>
<tr><td style="padding-top:20px;font-size:12px;color:#64748b">Sent by the SmartTutor team. You get these only when ${esc(first)} seems stuck, at most once every 3 days. <a href="${esc(input.unsubscribeUrl)}" style="color:#64748b">Stop these reminders</a>.</td></tr>
</table></td></tr></table></body></html>`;

  return { subject, html, text };
}
