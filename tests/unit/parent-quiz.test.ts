import { describe, expect, it } from "vitest";
import { buildQuizReport, percentRight, quizHeadline, quizTotals, quizTotalsByStudent, triesText, type QuizAttemptRow } from "@/lib/parent/quiz";
import type { ChildReport } from "@/lib/parent/report";

const report: ChildReport = {
  lastActiveAt: null,
  totalSeconds: 0,
  pagesDone: 0,
  pagesTotal: 3,
  week: { seconds: 0, pagesCompleted: 0, days: [] },
  recent: [],
  subjects: [
    {
      label: "Science",
      chapters: [
        {
          id: "ch7",
          slug: "work",
          chapterNumber: 7,
          title: "Work and Energy",
          pagesDone: 0,
          pagesTotal: 3,
          seconds: 0,
          lastSeenAt: null,
          sections: [
            { id: "s1", code: "7.1", title: "Work", pagesDone: 0, pagesTotal: 2, seconds: 0 },
            { id: "s2", code: "7.2", title: "Energy", pagesDone: 0, pagesTotal: 1, seconds: 0 },
          ],
        },
      ],
    },
  ],
};

const attempt = (sectionId: string, score: number, at: string, studentId = "kid"): QuizAttemptRow => ({
  studentId,
  sectionId,
  chapterId: "ch7",
  score,
  total: 3,
  passed: score >= 2,
  completedAt: at,
});

describe("quick-check scores", () => {
  const attempts = [
    attempt("s1", 1, "2026-12-08T10:00:00Z"),
    attempt("s1", 3, "2026-12-08T10:05:00Z"),
    attempt("s2", 1, "2026-12-08T11:00:00Z"),
  ];

  it("counts sections, not retries", () => {
    expect(quizTotals(attempts)).toEqual({
      sectionsTried: 2,
      sectionsPassed: 1,
      answersRight: 5,
      answersTotal: 9,
      lastAt: "2026-12-08T11:00:00Z",
    });
  });

  it("lists sections latest first with best score and tries", () => {
    const q = buildQuizReport(report, attempts);
    expect(q.byChapter).toEqual({ ch7: { tried: 2, passed: 1 } });
    expect(q.sections.map((s) => [s.sectionCode, s.bestScore, s.passed, s.tries])).toEqual([
      ["7.2", 1, false, 1],
      ["7.1", 3, true, 2],
    ]);
    expect(triesText(q.sections[0])).toBe("Not passed yet");
    expect(triesText(q.sections[1])).toBe("Passed after 2 tries");
  });

  it("writes one plain line, or nothing before the first quick check", () => {
    expect(quizHeadline(quizTotals(attempts))).toBe("Passed 1 of 2 quick checks, with 56% of answers right.");
    expect(quizHeadline(quizTotals([]))).toBeNull();
    expect(percentRight(quizTotals([]))).toBeNull();
  });

  it("groups by learner for the admin list", () => {
    const byKid = quizTotalsByStudent([...attempts, attempt("s1", 2, "2026-12-08T12:00:00Z", "other")]);
    expect(byKid.get("kid")?.sectionsTried).toBe(2);
    expect(byKid.get("other")).toMatchObject({ sectionsTried: 1, sectionsPassed: 1 });
  });
});
