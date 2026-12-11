import type { QuizAttemptRow } from "@/lib/parent/quiz";
import type { ChildReport } from "@/lib/parent/report";

/**
 * Board-ready score: how ready a learner is for the board exam, per chapter and per subject,
 * from 0 to 100. Worked out from what the learner already did, so it can't drift:
 *
 *   chapter test   60%   the latest test counts most (70% latest, 30% best), so it shows today
 *   quick checks   30%   best score in each section that has one; sections not tried count 0
 *   pages read     10%
 *
 * Parts a chapter doesn't have (no pages yet, no quick checks) are left out and the rest scaled up.
 * Without a chapter test the score stops at 70: the test is the closest thing to the real paper.
 * A chapter not touched for 3 weeks loses 5 points a week, up to 15, so it comes back for revision.
 * Subjects average their chapters, weighted by how many marks past board papers gave each one.
 */

export const READY_TARGET = 85;
const NO_TEST_CAP = 70;
const STALE_DAYS = 21;

export type ChapterFacts = {
  /** Sections with a quick check. */
  quizSections: number;
  /** A chapter test can be set. */
  testReady: boolean;
  /** Average marks per past board paper (0 when none read yet). */
  boardMarks: number;
  boardPapers: number;
};

export type TestRow = { chapterId: string; pct: number; submittedAt: string };

export type Band = "not_started" | "started" | "building" | "nearly" | "ready";

export type NextStep =
  | { kind: "read"; pagesLeft: number }
  | { kind: "quick_checks"; left: number }
  | { kind: "test" }
  | { kind: "retake"; lastPct: number }
  | { kind: "refresh"; daysAgo: number }
  | { kind: "keep" };

export type ChapterReady = {
  id: string;
  slug: string;
  number: number;
  title: string;
  subjectId: string;
  subject: string;
  score: number;
  band: Band;
  /** Each part 0-100, or null when the chapter has none of it. */
  parts: { test: number | null; quick: number | null; read: number | null };
  pagesDone: number;
  pagesTotal: number;
  quizSections: number;
  quizPassed: number;
  testReady: boolean;
  tests: number;
  lastTestPct: number | null;
  /** Days since the learner last did anything in the chapter; null if never. */
  daysAgo: number | null;
  boardMarks: number;
  /** What would raise the score most, in order. */
  steps: NextStep[];
};

export type SubjectReady = {
  id: string;
  name: string;
  label: string;
  score: number;
  band: Band;
  chapters: ChapterReady[];
  ready: number;
  /** Past board papers are used to weight chapters. */
  weighted: boolean;
};

export function bandFor(score: number, touched = score > 0): Band {
  if (!touched) return "not_started";
  if (score >= READY_TARGET) return "ready";
  if (score >= 70) return "nearly";
  if (score >= 40) return "building";
  return "started";
}

export const BAND_LABEL: Record<Band, string> = {
  not_started: "Not started",
  started: "Just started",
  building: "Getting there",
  nearly: "Nearly ready",
  ready: "Board ready",
};

const DAY = 86_400_000;

function daysBetween(from: string, now: Date) {
  return Math.max(0, Math.floor((now.getTime() - Date.parse(from)) / DAY));
}

function later(a: string | null, b: string | null) {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(b) > Date.parse(a) ? b : a;
}

/** One chapter's score. Pure, so it is unit-tested. */
export function scoreChapter(input: {
  pagesDone: number;
  pagesTotal: number;
  quizSections: number;
  /** Best fraction (0-1) per section tried. */
  sectionBest: number[];
  sectionsPassed: number;
  testReady: boolean;
  /** Test percentages, newest first. */
  tests: number[];
  lastActivity: string | null;
  now: Date;
}): { score: number; parts: ChapterReady["parts"]; daysAgo: number | null; touched: boolean } {
  const read = input.pagesTotal > 0 ? (100 * input.pagesDone) / input.pagesTotal : null;
  const quick =
    input.quizSections > 0
      ? (100 * input.sectionBest.slice(0, input.quizSections).reduce((n, b) => n + b, 0)) / input.quizSections
      : null;
  const test = input.tests.length > 0 ? 0.7 * input.tests[0] + 0.3 * Math.max(...input.tests) : null;

  const parts: Array<[number | null, number]> = [
    [test, 0.6],
    [quick, 0.3],
    [read, 0.1],
  ];
  let sum = 0;
  let weight = 0;
  for (const [value, w] of parts) {
    if (value === null) continue;
    sum += value * w;
    weight += w;
  }
  let score = weight > 0 ? sum / weight : 0;
  if (test === null && input.testReady) score = Math.min(score, NO_TEST_CAP);

  const daysAgo = input.lastActivity ? daysBetween(input.lastActivity, input.now) : null;
  if (daysAgo !== null && daysAgo > STALE_DAYS) score -= Math.min(15, 5 * Math.ceil((daysAgo - STALE_DAYS) / 7));

  const touched = input.pagesDone > 0 || input.sectionBest.length > 0 || input.tests.length > 0;
  return {
    score: touched ? Math.max(0, Math.min(100, Math.round(score))) : 0,
    parts: {
      test: test === null ? null : Math.round(test),
      quick: quick === null ? null : Math.round(quick),
      read: read === null ? null : Math.round(read),
    },
    daysAgo,
    touched,
  };
}

/** What to do next in a chapter, most useful first. */
export function nextSteps(c: Omit<ChapterReady, "steps" | "band">): NextStep[] {
  const steps: NextStep[] = [];
  if (c.score >= READY_TARGET) return [{ kind: "keep" }];
  const pagesLeft = c.pagesTotal - c.pagesDone;
  if (c.pagesTotal > 0 && pagesLeft > 0 && c.pagesDone / c.pagesTotal < 0.8) steps.push({ kind: "read", pagesLeft });
  if (c.quizSections > c.quizPassed && (c.parts.quick ?? 100) < 80) steps.push({ kind: "quick_checks", left: c.quizSections - c.quizPassed });
  if (c.testReady && c.tests === 0) steps.push({ kind: "test" });
  else if (c.testReady && c.lastTestPct !== null && c.lastTestPct < 80) steps.push({ kind: "retake", lastPct: c.lastTestPct });
  if (steps.length === 0 && c.score < READY_TARGET && c.daysAgo !== null && c.daysAgo > STALE_DAYS) {
    steps.push({ kind: "refresh", daysAgo: c.daysAgo });
  }
  if (steps.length === 0 && c.score < READY_TARGET && c.testReady) steps.push({ kind: "retake", lastPct: c.lastTestPct ?? 0 });
  if (steps.length === 0) steps.push({ kind: "keep" });
  return steps;
}

/** Board-ready scores for every subject and chapter of a learner. Pure, so it is unit-tested. */
export function buildReadiness(
  report: ChildReport,
  quiz: QuizAttemptRow[],
  tests: TestRow[],
  facts: Map<string, ChapterFacts>,
  now: Date,
): SubjectReady[] {
  // Best fraction and pass per section.
  const sectionBest = new Map<string, { chapterId: string; best: number; passed: boolean; at: string }>();
  for (const a of quiz) {
    const frac = a.total > 0 ? a.score / a.total : 0;
    const s = sectionBest.get(a.sectionId);
    if (!s) sectionBest.set(a.sectionId, { chapterId: a.chapterId, best: frac, passed: a.passed, at: a.completedAt });
    else {
      s.best = Math.max(s.best, frac);
      s.passed ||= a.passed;
      s.at = later(s.at, a.completedAt)!;
    }
  }
  const testsByChapter = new Map<string, TestRow[]>();
  for (const t of [...tests].sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt))) {
    testsByChapter.set(t.chapterId, [...(testsByChapter.get(t.chapterId) ?? []), t]);
  }

  return report.subjects
    .filter((s) => s.chapters.length > 0)
    .map((subject) => {
      const id = subject.id ?? subject.label;
      const name = subject.name ?? subject.label;
      const chapters = subject.chapters.map((ch): ChapterReady => {
        const f = facts.get(ch.id) ?? { quizSections: 0, testReady: false, boardMarks: 0, boardPapers: 0 };
        const sections = ch.sections.map((s) => sectionBest.get(s.id)).filter((s) => s !== undefined);
        const chTests = testsByChapter.get(ch.id) ?? [];
        let last = ch.lastSeenAt;
        for (const s of sections) last = later(last, s.at);
        for (const t of chTests) last = later(last, t.submittedAt);
        const r = scoreChapter({
          pagesDone: ch.pagesDone,
          pagesTotal: ch.pagesTotal,
          quizSections: Math.max(f.quizSections, sections.length),
          sectionBest: sections.map((s) => s.best),
          sectionsPassed: sections.filter((s) => s.passed).length,
          testReady: f.testReady,
          tests: chTests.map((t) => t.pct),
          lastActivity: last,
          now,
        });
        const base = {
          id: ch.id,
          slug: ch.slug,
          number: ch.chapterNumber,
          title: ch.title,
          subjectId: id,
          subject: name,
          score: r.score,
          parts: r.parts,
          pagesDone: ch.pagesDone,
          pagesTotal: ch.pagesTotal,
          quizSections: Math.max(f.quizSections, sections.length),
          quizPassed: sections.filter((s) => s.passed).length,
          testReady: f.testReady || chTests.length > 0,
          tests: chTests.length,
          lastTestPct: chTests[0]?.pct ?? null,
          daysAgo: r.daysAgo,
          boardMarks: f.boardMarks,
        };
        return { ...base, band: bandFor(r.score, r.touched), steps: nextSteps(base) };
      });
      const weighted = chapters.some((c) => c.boardMarks > 0);
      const w = (c: ChapterReady) => (weighted ? 1 + c.boardMarks / 5 : 1);
      const total = chapters.reduce((n, c) => n + w(c), 0);
      const score = total > 0 ? Math.round(chapters.reduce((n, c) => n + c.score * w(c), 0) / total) : 0;
      return {
        id,
        name,
        label: subject.label,
        score,
        band: bandFor(score, chapters.some((c) => c.band !== "not_started")),
        chapters,
        ready: chapters.filter((c) => c.band === "ready").length,
        weighted,
      };
    });
}

/** Whole-class score: subjects averaged by chapter count. */
export function overallScore(subjects: SubjectReady[]): number {
  const n = subjects.reduce((k, s) => k + s.chapters.length, 0);
  return n > 0 ? Math.round(subjects.reduce((k, s) => k + s.score * s.chapters.length, 0) / n) : 0;
}

/** "Read 4 more pages", "Pass 2 quick checks", "Take the chapter test" ... */
export function stepText(step: NextStep): string {
  switch (step.kind) {
    case "read":
      return `Read the ${step.pagesLeft} page${step.pagesLeft === 1 ? "" : "s"} left`;
    case "quick_checks":
      return step.left === 1 ? "Pass the quick check you have left" : `Pass ${step.left} more quick checks`;
    case "test":
      return "Take the chapter test";
    case "retake":
      return step.lastPct > 0 ? `Retake the chapter test (last time ${step.lastPct}%)` : "Retake the chapter test";
    case "refresh":
      return `Revise it: last studied ${step.daysAgo} days ago`;
    case "keep":
      return "Ready. A quick look at the key words keeps it fresh";
  }
}

/** Where a step happens. */
export function stepHref(step: NextStep, slug: string): string {
  return step.kind === "test" || step.kind === "retake" ? `/exam/${slug}` : `/learn/${slug}`;
}
