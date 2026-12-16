import { describe, expect, it } from "vitest";
import type { ChapterWithLessons } from "@/lib/curriculum/repository";
import { buildChildReport, formatDuration, formatLastActive, indiaDay, lastSevenDays } from "@/lib/parent/report";

const page = (id: string, sectionId: string, sequence: number) => ({
  id,
  sectionId,
  sequence,
  title: `Page ${id}`,
  teachingText: "",
  practicalExample: null,
  activity: null,
  keyPoint: null,
  formula: null,
  visual: null,
  keyTerms: [],
  kind: "teaching" as const,
  problem: null,
});

const chapter: ChapterWithLessons = {
  id: "ch7",
  title: "Work and Energy",
  slug: "work",
  chapterNumber: 7,
  sections: [
    { id: "s1", code: "7.1", title: "Work", sequence: 1, pages: [page("p1", "s1", 1), page("p2", "s1", 2)] },
    { id: "s2", code: "7.2", title: "Energy", sequence: 2, pages: [page("p3", "s2", 1)] },
  ],
};

// 2026-12-07 15:00 India time
const now = new Date("2026-12-07T09:30:00Z");

describe("buildChildReport", () => {
  it("summarises progress, time and the week", () => {
    const report = buildChildReport(
      [{ label: "Science", chapters: [chapter] }],
      [
        { lessonPageId: "p1", completionStatus: "completed", lastSeenAt: "2026-12-05T10:00:00Z", completedAt: "2026-12-05T10:05:00Z", activeSeconds: 300 },
        { lessonPageId: "p2", completionStatus: "completed", lastSeenAt: "2026-12-07T08:00:00Z", completedAt: "2026-11-20T08:00:00Z", activeSeconds: 120 },
        { lessonPageId: "p3", completionStatus: "in_progress", lastSeenAt: "2026-12-06T08:00:00Z", completedAt: null, activeSeconds: 60 },
      ],
      [
        { day: "2026-12-07", seconds: 120 },
        { day: "2026-11-30", seconds: 999 }, // outside the last seven days
        { day: "2026-12-05", seconds: 300 },
      ],
      now,
    );
    expect(report.pagesDone).toBe(2);
    expect(report.pagesTotal).toBe(3);
    expect(report.totalSeconds).toBe(480);
    expect(report.lastActiveAt).toBe("2026-12-07T08:00:00Z");
    expect(report.week.seconds).toBe(420);
    expect(report.week.pagesCompleted).toBe(1);
    expect(report.week.days).toHaveLength(7);
    expect(report.week.previousSeconds).toBe(999); // 30 Nov is in the week before
    const ch = report.subjects[0].chapters[0];
    expect(ch.pagesDone).toBe(2);
    expect(ch.seconds).toBe(480);
    expect(ch.sections.map((s) => [s.code, s.pagesDone, s.pagesTotal, s.seconds])).toEqual([
      ["7.1", 2, 2, 420],
      ["7.2", 0, 1, 60],
    ]);
    expect(report.recent.map((r) => r.pageTitle)).toEqual(["Page p2", "Page p3", "Page p1"]);
  });

  it("handles a child who has not started", () => {
    const report = buildChildReport([{ label: "Science", chapters: [chapter] }], [], [], now);
    expect(report.lastActiveAt).toBeNull();
    expect(report.pagesDone).toBe(0);
    expect(report.week.seconds).toBe(0);
    expect(report.recent).toEqual([]);
  });
});

describe("India dates and formatting", () => {
  it("uses India time for days", () => {
    expect(indiaDay(new Date("2026-12-06T19:00:00Z"))).toBe("2026-12-07");
    expect(lastSevenDays(now)).toEqual([
      "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07",
    ]);
  });

  it("formats durations", () => {
    expect(formatDuration(0)).toBe("none");
    expect(formatDuration(30)).toBe("under a minute");
    expect(formatDuration(720)).toBe("12 min");
    expect(formatDuration(3900)).toBe("1 h 5 min");
  });

  it("formats last active", () => {
    expect(formatLastActive(null, now)).toBe("Not started yet");
    expect(formatLastActive("2026-12-07T09:00:00Z", now)).toBe("30 min ago");
    expect(formatLastActive("2026-12-07T05:00:00Z", now)).toBe("4 h ago");
    expect(formatLastActive("2026-12-06T09:00:00Z", now)).toBe("yesterday");
    expect(formatLastActive("2026-12-03T09:00:00Z", now)).toBe("4 days ago");
  });
});
