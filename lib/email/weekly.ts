import { type ChildReport, formatDuration, formatLastActive } from "@/lib/parent/report";

export type WeeklyChild = { name: string; grade: string; report: ChildReport };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Chapters the child worked on this week, most pages done first. */
function activeChapters(report: ChildReport) {
  return report.subjects
    .flatMap((s) => s.chapters)
    .filter((c) => c.seconds > 0 || c.pagesDone > 0)
    .sort((a, b) => b.pagesDone - a.pagesDone || b.seconds - a.seconds)
    .slice(0, 5);
}

/** The weekly summary email for one parent. Pure, so it is unit-tested. */
export function renderWeeklyEmail(input: {
  parentName: string;
  children: WeeklyChild[];
  siteUrl: string;
  unsubscribeUrl: string;
  now: Date;
}): { subject: string; html: string; text: string } {
  const names = input.children.map((c) => c.name);
  const subject =
    names.length === 1 ? `${names[0]}'s week on SmartTutor` : `Your children's week on SmartTutor`;

  const textParts = [`Hello ${input.parentName},`, "", "Here is what happened on SmartTutor in the last 7 days.", ""];
  const htmlChildren = input.children
    .map(({ name, grade, report }) => {
      const chapters = activeChapters(report);
      textParts.push(
        `${name} (Grade ${grade})`,
        `  Time learning: ${formatDuration(report.week.seconds)}`,
        `  Pages finished: ${report.week.pagesCompleted}`,
        `  Last active: ${formatLastActive(report.lastActiveAt, input.now)}`,
        ...chapters.map((c) => `  - Ch ${c.chapterNumber} ${c.title}: ${c.pagesDone} of ${c.pagesTotal} pages`),
        "",
      );
      const quiet = report.week.seconds === 0 && report.week.pagesCompleted === 0;
      return `
<tr><td style="padding:16px 0 4px;font-size:18px;font-weight:700;color:#0f172a">${esc(name)} <span style="font-weight:400;color:#64748b">· Grade ${esc(grade)}</span></td></tr>
<tr><td>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td style="padding:8px 12px;background:#f8fafc;border-radius:8px;width:33%"><div style="font-size:12px;color:#64748b">Time learning</div><div style="font-size:18px;font-weight:600;color:#0f172a">${formatDuration(report.week.seconds)}</div></td>
    <td style="width:8px"></td>
    <td style="padding:8px 12px;background:#f8fafc;border-radius:8px;width:33%"><div style="font-size:12px;color:#64748b">Pages finished</div><div style="font-size:18px;font-weight:600;color:#0f172a">${report.week.pagesCompleted}</div></td>
    <td style="width:8px"></td>
    <td style="padding:8px 12px;background:#f8fafc;border-radius:8px;width:33%"><div style="font-size:12px;color:#64748b">Last active</div><div style="font-size:18px;font-weight:600;color:#0f172a">${esc(formatLastActive(report.lastActiveAt, input.now))}</div></td>
  </tr></table>
</td></tr>
${
  quiet
    ? `<tr><td style="padding:8px 0;color:#475569;font-size:14px">${esc(name)} didn't open a lesson this week. A short session of 15 minutes a day goes a long way.</td></tr>`
    : chapters
        .map(
          (c) =>
            `<tr><td style="padding:4px 0;font-size:14px;color:#334155">Ch ${c.chapterNumber}. ${esc(c.title)}: <strong>${c.pagesDone} of ${c.pagesTotal}</strong> pages done</td></tr>`,
        )
        .join("")
}`;
    })
    .join("");

  textParts.push(`See more: ${input.siteUrl}/parent`, "", `Stop these emails: ${input.unsubscribeUrl}`);

  const html = `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;padding:24px">
<tr><td style="font-size:16px;font-weight:700;color:#1d4ed8">SmartTutor</td></tr>
<tr><td style="padding-top:12px;font-size:15px;color:#0f172a">Hello ${esc(input.parentName)},</td></tr>
<tr><td style="padding-top:4px;font-size:15px;color:#334155">Here is what happened in the last 7 days.</td></tr>
${htmlChildren}
<tr><td style="padding-top:20px"><a href="${esc(input.siteUrl)}/parent" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:600">Open the Parent view</a></td></tr>
<tr><td style="padding-top:20px;font-size:12px;color:#64748b">You get this because weekly summaries are on for your SmartTutor account. <a href="${esc(input.unsubscribeUrl)}" style="color:#64748b">Stop these emails</a>.</td></tr>
</table></td></tr></table></body></html>`;

  return { subject, html, text: textParts.join("\n") };
}
