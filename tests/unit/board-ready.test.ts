import { describe, expect, it } from "vitest";
import type { ChildReport } from "@/lib/parent/report";
import { addDays, buildPlan, examDateFor, planWeeks } from "@/lib/ready/plan";
import { bandFor, buildReadiness, overallScore, scoreChapter, stepHref, stepText, type ChapterFacts } from "@/lib/ready/score";

const now = new Date("2026-12-11T10:00:00Z");
const base = { pagesDone: 0, pagesTotal: 10, quizSections: 4, sectionBest: [], sectionsPassed: 0, testReady: true, tests: [], lastActivity: null, now };

describe("scoreChapter", () => {
  it("is 0 before anything is done", () => {
    expect(scoreChapter(base).score).toBe(0);
    expect(scoreChapter(base).touched).toBe(false);
  });

  it("stops at 70 without a chapter test", () => {
    const r = scoreChapter({ ...base, pagesDone: 10, sectionBest: [1, 1, 1, 1], sectionsPassed: 4, lastActivity: now.toISOString() });
    expect(r.score).toBe(70);
  });

  it("weighs test 60, quick checks 30, pages 10", () => {
    const r = scoreChapter({ ...base, pagesDone: 5, sectionBest: [1, 1], tests: [80], lastActivity: now.toISOString() });
    // test 80*.6=48, quick 50*.3=15, read 50*.1=5
    expect(r.score).toBe(68);
    expect(r.parts).toEqual({ test: 80, quick: 50, read: 50 });
  });

  it("counts the latest test most", () => {
    const r = scoreChapter({ ...base, quizSections: 0, pagesTotal: 0, tests: [50, 90], lastActivity: now.toISOString() });
    expect(r.score).toBe(62); // .7*50 + .3*90
  });

  it("uses only the parts a chapter has", () => {
    const r = scoreChapter({ ...base, quizSections: 0, pagesTotal: 0, tests: [92], lastActivity: now.toISOString() });
    expect(r.score).toBe(92);
  });

  it("drops a chapter not touched for weeks, by at most 15", () => {
    const old = new Date(now.getTime() - 30 * 86_400_000).toISOString();
    expect(scoreChapter({ ...base, quizSections: 0, pagesTotal: 0, tests: [90], lastActivity: old }).score).toBe(80);
    const older = new Date(now.getTime() - 120 * 86_400_000).toISOString();
    expect(scoreChapter({ ...base, quizSections: 0, pagesTotal: 0, tests: [90], lastActivity: older }).score).toBe(75);
  });
});

describe("bands", () => {
  it("names each band", () => {
    expect(bandFor(0, false)).toBe("not_started");
    expect(bandFor(20)).toBe("started");
    expect(bandFor(55)).toBe("building");
    expect(bandFor(75)).toBe("nearly");
    expect(bandFor(85)).toBe("ready");
  });
});

const chapter = (id: string, n: number, pagesDone: number, lastSeenAt: string | null = null) => ({
  id,
  slug: `ch-${n}`,
  chapterNumber: n,
  title: `Chapter ${n}`,
  pagesDone,
  pagesTotal: 4,
  seconds: 0,
  lastSeenAt,
  sections: [
    { id: `${id}-s1`, code: `${n}.1`, title: "One", pagesDone: Math.min(2, pagesDone), pagesTotal: 2, seconds: 0 },
    { id: `${id}-s2`, code: `${n}.2`, title: "Two", pagesDone: Math.max(0, pagesDone - 2), pagesTotal: 2, seconds: 0 },
  ],
});

const report: ChildReport = {
  lastActiveAt: null,
  totalSeconds: 0,
  pagesDone: 0,
  pagesTotal: 0,
  week: { seconds: 0, pagesCompleted: 0, days: [] },
  recent: [],
  subjects: [
    { label: "Science (Book)", id: "sci", name: "Science", chapters: [chapter("c1", 1, 4, now.toISOString()), chapter("c2", 2, 0)] },
    { label: "Maths (Book)", id: "mat", name: "Mathematics", chapters: [chapter("m1", 1, 2, now.toISOString())] },
  ],
};
const facts = new Map<string, ChapterFacts>([
  ["c1", { quizSections: 2, testReady: true, boardMarks: 0, boardPapers: 0 }],
  ["c2", { quizSections: 2, testReady: true, boardMarks: 0, boardPapers: 0 }],
  ["m1", { quizSections: 2, testReady: true, boardMarks: 0, boardPapers: 0 }],
]);
const at = now.toISOString();

describe("buildReadiness", () => {
  const subjects = buildReadiness(
    report,
    [
      { studentId: "k", sectionId: "c1-s1", chapterId: "c1", score: 3, total: 3, passed: true, completedAt: at },
      { studentId: "k", sectionId: "c1-s2", chapterId: "c1", score: 2, total: 3, passed: true, completedAt: at },
    ],
    [{ chapterId: "c1", pct: 88, submittedAt: at }],
    facts,
    now,
  );

  it("scores each chapter and subject", () => {
    const [sci, mat] = subjects;
    expect(sci.chapters[0].score).toBe(88); // test 88*.6 + quick 83*.3 + read 100*.1 = 87.8
    expect(sci.chapters[0].band).toBe("ready");
    expect(sci.chapters[1].band).toBe("not_started");
    expect(sci.score).toBe(44);
    expect(sci.ready).toBe(1);
    expect(mat.chapters[0].steps.map((s) => s.kind)).toEqual(["read", "quick_checks", "test"]);
    expect(overallScore(subjects)).toBe(Math.round((44 * 2 + mat.score) / 3));
  });

  it("suggests where to go next", () => {
    const c2 = subjects[0].chapters[1];
    expect(c2.steps.map((s) => s.kind)).toEqual(["read", "quick_checks", "test"]);
    expect(stepText(c2.steps[0])).toBe("Read the 4 pages left");
    expect(stepHref(c2.steps[2], c2.slug)).toBe("/exam/ch-2");
    expect(stepHref(c2.steps[0], c2.slug)).toBe("/learn/ch-2");
  });

  it("plans the work before each exam", () => {
    const dates = new Map([
      ["sci", examDateFor("10", "Science", undefined)],
      ["mat", examDateFor("10", "Mathematics", undefined)],
    ]);
    expect(dates.get("mat")).toEqual({ date: "2027-02-17", source: "cbse" });
    expect(dates.get("sci")!.date).toBe("2027-02-22");

    const plan = buildPlan(subjects, dates, "2026-12-11");
    expect(plan.exams.map((e) => e.subject)).toEqual(["Mathematics", "Science"]);
    expect(plan.totalTasks).toBe(6);
    expect(plan.overflow).toBe(0);
    expect(plan.perDay).toBe(1);
    // Every task lands before its subject's revision days.
    const scheduled = plan.days.flatMap((d) => d.tasks.map((t) => ({ day: d.day, t })));
    expect(scheduled).toHaveLength(6);
    expect(plan.days[0].tasks).toHaveLength(1);
    // A chapter's steps stay in order.
    const c2 = scheduled.filter((x) => x.t.chapterId === "c2").map((x) => x.t.step.kind);
    expect(c2).toEqual(["read", "quick_checks", "test"]);
    // Exam days and revision days.
    expect(plan.days.find((d) => d.day === "2027-02-17")!.exams).toEqual(["Mathematics"]);
    expect(plan.days.find((d) => d.day === "2027-02-16")!.revision).toEqual(["Mathematics"]);
    expect(plan.days.at(-1)!.day).toBe("2027-02-22");
    expect(planWeeks(plan)[0].chapters.length).toBeGreaterThan(0);
  });

  it("fits up to 3 tasks a day and counts what doesn't fit", () => {
    const tight = new Map([
      ["sci", { date: addDays("2026-12-11", 2), source: "set" as const }],
      ["mat", { date: addDays("2026-12-11", 40), source: "set" as const }],
    ]);
    const plan = buildPlan(subjects, tight, "2026-12-11");
    // Science has 2 study days (today, tomorrow); chapter 2 needs 3 steps, one a day.
    expect(plan.overflow).toBe(1);
  });

  it("asks for a date once every exam is over", () => {
    const past = new Map([
      ["sci", { date: "2026-03-01", source: "set" as const }],
      ["mat", { date: "2026-03-01", source: "set" as const }],
    ]);
    expect(buildPlan(subjects, past, "2026-12-11").days).toEqual([]);
  });
});
