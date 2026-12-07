import { describe, expect, it } from "vitest";
import { renderWeeklyEmail } from "@/lib/email/weekly";
import type { ChildReport } from "@/lib/parent/report";

const now = new Date("2026-12-07T09:30:00Z");
const report = (seconds: number, pages: number): ChildReport => ({
  lastActiveAt: seconds ? "2026-12-07T09:00:00Z" : null,
  totalSeconds: seconds,
  pagesDone: pages,
  pagesTotal: 10,
  week: { seconds, pagesCompleted: pages, days: [] },
  subjects: [
    {
      label: "Science",
      chapters: [
        { id: "c", slug: "c", chapterNumber: 7, title: "Work & Energy", pagesDone: pages, pagesTotal: 10, seconds, lastSeenAt: null, sections: [] },
      ],
    },
  ],
  recent: [],
});

describe("renderWeeklyEmail", () => {
  const email = renderWeeklyEmail({
    parentName: "Priya",
    children: [
      { name: "Anika", grade: "9", report: report(3900, 4) },
      { name: "Rohan <b>", grade: "7", report: report(0, 0) },
    ],
    siteUrl: "https://example.test",
    unsubscribeUrl: "https://example.test/unsubscribe?f=1&t=x",
    now,
  });

  it("summarises each child", () => {
    expect(email.subject).toBe("Your children's week on SmartTutor");
    expect(email.text).toContain("Time learning: 1 h 5 min");
    expect(email.text).toContain("Ch 7 Work & Energy: 4 of 10 pages");
    expect(email.html).toContain("didn't open a lesson this week");
  });

  it("escapes names and includes the unsubscribe link", () => {
    expect(email.html).toContain("Rohan &lt;b&gt;");
    expect(email.html).toContain("Work &amp; Energy");
    expect(email.html).toContain("unsubscribe?f=1&amp;t=x");
  });

  it("names a single child in the subject", () => {
    const one = renderWeeklyEmail({ parentName: "P", children: [{ name: "Anika", grade: "9", report: report(60, 1) }], siteUrl: "s", unsubscribeUrl: "u", now });
    expect(one.subject).toBe("Anika's week on SmartTutor");
  });
});
