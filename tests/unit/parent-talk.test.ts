import { describe, expect, it } from "vitest";
import type { QuizReport, SectionQuizResult } from "@/lib/parent/quiz";
import type { ChildReport } from "@/lib/parent/report";
import { talkingPoints, weekChange } from "@/lib/parent/talk";

const section = (over: Partial<SectionQuizResult>): SectionQuizResult => ({
  sectionId: "s",
  chapterNumber: 7,
  sectionCode: "7.2",
  sectionTitle: "Kinetic energy",
  passed: true,
  bestScore: 3,
  total: 3,
  tries: 1,
  lastAt: "2026-12-07T08:00:00Z",
  ...over,
});
const quiz = (sections: SectionQuizResult[]) => ({ sections }) as QuizReport;
const report = (activeDays = 0) =>
  ({ week: { days: Array.from({ length: 7 }, (_, i) => ({ day: `d${i}`, seconds: i < activeDays ? 600 : 0 })) } }) as ChildReport;

describe("talkingPoints", () => {
  it("praises effort first, then asks about the latest section not passed", () => {
    const points = talkingPoints(
      quiz([
        section({ sectionId: "a", sectionCode: "7.3", sectionTitle: "Potential energy", passed: false, bestScore: 1, tries: 2 }),
        section({ sectionId: "b" }),
        section({ sectionId: "c", sectionCode: "7.1", sectionTitle: "Work", tries: 3, bestScore: 2 }),
      ]),
      report(),
    );
    expect(points).toEqual([
      { kind: "praise", what: "Passed 7.1 Work after 3 tries.", say: expect.stringContaining("didn't give up on work") },
      { kind: "ask", what: "7.3 Potential energy: 1 of 3 so far.", say: expect.stringContaining("teach me potential energy") },
    ]);
  });

  it("praises a perfect score when nothing took retries", () => {
    expect(talkingPoints(quiz([section({})]), report())[0].what).toBe("Got 3 of 3 on 7.2 Kinetic energy, first try.");
  });

  it("falls back to steady days, and says nothing with no data", () => {
    expect(talkingPoints(quiz([]), report(4))).toEqual([expect.objectContaining({ what: "Learned on 4 days this week." })]);
    expect(talkingPoints(quiz([]), report(1))).toEqual([]);
  });
});

describe("weekChange", () => {
  it("compares minutes with last week", () => {
    expect(weekChange(30 * 60, 18 * 60)).toEqual({ text: "Up 12 min on last week", up: true });
    expect(weekChange(10 * 60, 95 * 60)).toEqual({ text: "Down 1 h 25 min on last week", up: false });
    expect(weekChange(600, 610)).toEqual({ text: "Same as last week", up: true });
    expect(weekChange(0, 0)).toBeNull();
    expect(weekChange(600, null)).toBeNull();
  });
});
