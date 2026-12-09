import type { ChildReport } from "@/lib/parent/report";

/** One finished quick check (quiz_attempts row with completed_at set). */
export type QuizAttemptRow = {
  studentId: string;
  sectionId: string;
  chapterId: string;
  score: number;
  total: number;
  passed: boolean;
  completedAt: string;
};

/** Totals over a learner's quick checks, counted per section (retries don't inflate them). */
export type QuizTotals = {
  /** Sections with at least one finished quick check. */
  sectionsTried: number;
  /** Sections whose quick check the learner passed (2 of 3). */
  sectionsPassed: number;
  /** Right answers / answers over every finished attempt, retries included. */
  answersRight: number;
  answersTotal: number;
  lastAt: string | null;
};

/** The latest state of one section's quick check, for the "Recent quick checks" list. */
export type SectionQuizResult = {
  sectionId: string;
  chapterNumber: number | null;
  sectionCode: string | null;
  sectionTitle: string | null;
  passed: boolean;
  /** Best score, and the attempt total it was out of. */
  bestScore: number;
  total: number;
  tries: number;
  lastAt: string;
};

export type QuizReport = QuizTotals & {
  /** Per chapter id: sections tried and passed. */
  byChapter: Record<string, { tried: number; passed: number }>;
  /** Sections most recently attempted first. */
  sections: SectionQuizResult[];
};

type SectionAcc = { chapterId: string; passed: boolean; bestScore: number; total: number; tries: number; lastAt: string };

function bySection(attempts: QuizAttemptRow[]) {
  const map = new Map<string, SectionAcc>();
  for (const a of attempts) {
    const s = map.get(a.sectionId);
    if (!s) {
      map.set(a.sectionId, { chapterId: a.chapterId, passed: a.passed, bestScore: a.score, total: a.total, tries: 1, lastAt: a.completedAt });
      continue;
    }
    s.tries++;
    s.passed ||= a.passed;
    if (a.score / a.total > s.bestScore / s.total) {
      s.bestScore = a.score;
      s.total = a.total;
    }
    if (Date.parse(a.completedAt) > Date.parse(s.lastAt)) s.lastAt = a.completedAt;
  }
  return map;
}

/** Totals for one learner. Pure, so it is unit-tested. */
export function quizTotals(attempts: QuizAttemptRow[]): QuizTotals {
  const sections = [...bySection(attempts).values()];
  return {
    sectionsTried: sections.length,
    sectionsPassed: sections.filter((s) => s.passed).length,
    answersRight: attempts.reduce((n, a) => n + a.score, 0),
    answersTotal: attempts.reduce((n, a) => n + a.total, 0),
    lastAt: sections.reduce<string | null>((acc, s) => (!acc || Date.parse(s.lastAt) > Date.parse(acc) ? s.lastAt : acc), null),
  };
}

/** Totals for many learners at once, keyed by student id (admin Students list). */
export function quizTotalsByStudent(attempts: QuizAttemptRow[]): Map<string, QuizTotals> {
  const grouped = new Map<string, QuizAttemptRow[]>();
  for (const a of attempts) grouped.set(a.studentId, [...(grouped.get(a.studentId) ?? []), a]);
  return new Map([...grouped].map(([id, rows]) => [id, quizTotals(rows)]));
}

/** Everything the Parent view and the admin student page show about quick checks. Pure, so it is unit-tested. */
export function buildQuizReport(report: ChildReport, attempts: QuizAttemptRow[]): QuizReport {
  const where = new Map<string, { chapterNumber: number; code: string; title: string }>();
  for (const subject of report.subjects)
    for (const ch of subject.chapters)
      for (const s of ch.sections) where.set(s.id, { chapterNumber: ch.chapterNumber, code: s.code, title: s.title });

  const sections = bySection(attempts);
  const byChapter: QuizReport["byChapter"] = {};
  for (const s of sections.values()) {
    const c = (byChapter[s.chapterId] ??= { tried: 0, passed: 0 });
    c.tried++;
    if (s.passed) c.passed++;
  }

  return {
    ...quizTotals(attempts),
    byChapter,
    sections: [...sections]
      .map(([sectionId, s]) => {
        const w = where.get(sectionId);
        return {
          sectionId,
          chapterNumber: w?.chapterNumber ?? null,
          sectionCode: w?.code ?? null,
          sectionTitle: w?.title ?? null,
          passed: s.passed,
          bestScore: s.bestScore,
          total: s.total,
          tries: s.tries,
          lastAt: s.lastAt,
        };
      })
      .sort((a, b) => Date.parse(b.lastAt) - Date.parse(a.lastAt)),
  };
}

/** "82%" of answers right, or null before any quick check. */
export function percentRight(t: Pick<QuizTotals, "answersRight" | "answersTotal">): string | null {
  return t.answersTotal > 0 ? `${Math.round((t.answersRight / t.answersTotal) * 100)}%` : null;
}

/** One line a parent reads at a glance, e.g. "Passed 5 of 6 quick checks, with 82% of answers right." */
export function quizHeadline(t: QuizTotals): string | null {
  if (t.sectionsTried === 0) return null;
  const checks = t.sectionsTried === 1 ? "quick check" : "quick checks";
  return `Passed ${t.sectionsPassed} of ${t.sectionsTried} ${checks}, with ${percentRight(t)} of answers right.`;
}

/** "Passed first try", "Passed after 3 tries", "Not passed yet, 2 tries". */
export function triesText(s: Pick<SectionQuizResult, "passed" | "tries">): string {
  if (s.passed) return s.tries === 1 ? "Passed first try" : `Passed after ${s.tries} tries`;
  return s.tries === 1 ? "Not passed yet" : `Not passed yet, ${s.tries} tries`;
}
