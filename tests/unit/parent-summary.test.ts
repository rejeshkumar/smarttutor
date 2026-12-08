import { describe, expect, it } from "vitest";
import type { ChildReport } from "@/lib/parent/report";
import { activeDays, chaptersInProgress, weekDetail, weekHeadline } from "@/lib/parent/summary";

const chapter = (n: number, lastSeenAt: string | null, pagesDone = 0) => ({
  id: `c${n}`,
  slug: `ch-${n}`,
  chapterNumber: n,
  title: `Chapter ${n}`,
  pagesDone,
  pagesTotal: 10,
  seconds: 60,
  lastSeenAt,
  sections: [],
});

function report(over: Partial<ChildReport> = {}): ChildReport {
  return {
    lastActiveAt: "2026-12-08T10:00:00Z",
    totalSeconds: 840,
    pagesDone: 7,
    pagesTotal: 202,
    week: {
      seconds: 840,
      pagesCompleted: 7,
      days: [0, 0, 0, 0, 0, 720, 120].map((seconds, i) => ({ day: `2026-12-0${i + 2}`, seconds })),
    },
    subjects: [
      { label: "Science", chapters: [chapter(1, "2026-12-08T10:00:00Z", 3), chapter(2, null), chapter(7, "2026-12-07T10:00:00Z")] },
    ],
    recent: [],
    ...over,
  };
}

describe("parent summary", () => {
  it("lists only opened chapters, most recent first", () => {
    expect(chaptersInProgress(report()).map((c) => c.chapterNumber)).toEqual([1, 7]);
  });

  it("counts active days", () => {
    expect(activeDays(report())).toBe(2);
  });

  it("writes a one-line headline", () => {
    expect(weekHeadline("Ayush", report())).toBe("Ayush learned for 14 min this week, on 2 days.");
    const quiet = report({ week: { seconds: 0, pagesCompleted: 0, days: [] } });
    expect(weekHeadline("Ayush", quiet)).toBe("Ayush hasn't learned this week yet.");
    expect(weekHeadline("Ayush", { ...quiet, lastActiveAt: null })).toBe("Ayush hasn't started learning yet.");
  });

  it("says what was finished and where", () => {
    expect(weekDetail(report())).toBe("Finished 7 pages, last worked on Ch 1, Chapter 1.");
    expect(weekDetail(report({ week: { seconds: 60, pagesCompleted: 0, days: [] } }))).toBe("Last worked on Ch 1, Chapter 1.");
    expect(weekDetail(report({ subjects: [], week: { seconds: 0, pagesCompleted: 0, days: [] } }))).toBeNull();
  });
});
