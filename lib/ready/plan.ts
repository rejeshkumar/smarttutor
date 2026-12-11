import { READY_TARGET, type ChapterReady, type NextStep, type SubjectReady } from "./score";

/**
 * Revision plan: from today to each subject's exam, which chapter to work on each day.
 * It is worked out again every time it is shown, so finished work drops out by itself and a
 * missed day simply moves the rest along. Chapters already started come first, then those furthest from ready
 * and with the most marks in past board papers. The last days before an exam are kept for a full revision.
 */

/** Published CBSE date sheet 2027 (theory, phase 1), released 6 Nov 2026. */
const CBSE_2027_CLASS_10: Array<{ match: RegExp; date: string }> = [
  { match: /math/i, date: "2027-02-17" },
  { match: /science/i, date: "2027-02-22" },
];
/** Classes without a board exam: a guess at the school's final exams, which the learner changes. */
const SCHOOL_FINALS_GUESS = "2027-03-01";

export type ExamDate = { date: string; source: "set" | "cbse" | "guess" };

/** A subject's exam date: the one the learner or a parent set, else the CBSE date sheet, else a guess. */
export function examDateFor(grade: string, subject: string, set: string | undefined): ExamDate {
  if (set) return { date: set, source: "set" };
  if (grade === "10") {
    const hit = CBSE_2027_CLASS_10.find((d) => d.match.test(subject));
    if (hit) return { date: hit.date, source: "cbse" };
  }
  return { date: SCHOOL_FINALS_GUESS, source: "guess" };
}

export type PlanTask = {
  chapterId: string;
  slug: string;
  subjectId: string;
  subject: string;
  chapter: string;
  number: number;
  step: NextStep;
  /** Score now, so the plan can show what it is lifting. */
  score: number;
};

export type PlanDay = {
  day: string;
  tasks: PlanTask[];
  /** Exams on this day. */
  exams: string[];
  /** Kept for revising a whole subject before its exam. */
  revision: string[];
};

export type SubjectExam = { subjectId: string; subject: string; date: string; source: ExamDate["source"]; daysLeft: number };

export type RevisionPlan = {
  exams: SubjectExam[];
  days: PlanDay[];
  /** Tasks that don't fit before the exam at 3 a day. */
  overflow: number;
  /** Tasks a day the plan asks for. */
  perDay: number;
  totalTasks: number;
};

const DAY = 86_400_000;
const MAX_PER_DAY = 3;

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  return new Date(d.getTime() + n * DAY).toISOString().slice(0, 10);
}

export function daysUntil(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}

/** Sessions a chapter needs to reach ready: one per step, at most 3. */
function chapterTasks(c: ChapterReady): PlanTask[] {
  if (c.score >= READY_TARGET && !c.steps.some((s) => s.kind === "refresh")) return [];
  return c.steps
    .filter((s) => s.kind !== "keep")
    .slice(0, 3)
    .map((step) => ({
      chapterId: c.id,
      slug: c.slug,
      subjectId: c.subjectId,
      subject: c.subject,
      chapter: c.title,
      number: c.number,
      step,
      score: c.score,
    }));
}

/** Revision days kept before an exam: 1 for a week away, up to 3. */
function revisionDays(daysLeft: number): number {
  return daysLeft <= 3 ? 0 : Math.min(3, Math.max(1, Math.floor(daysLeft / 10)));
}

/**
 * The plan from today. `today` is an India-time YYYY-MM-DD. Pure, so it is unit-tested.
 * `horizon` limits how many days are returned (the whole plan is still worked out).
 */
export function buildPlan(
  subjects: SubjectReady[],
  dates: Map<string, ExamDate>,
  today: string,
  horizon = 400,
): RevisionPlan {
  const exams: SubjectExam[] = subjects
    .map((s) => {
      const d = dates.get(s.id) ?? { date: SCHOOL_FINALS_GUESS, source: "guess" as const };
      return { subjectId: s.id, subject: s.name, date: d.date, source: d.source, daysLeft: daysUntil(today, d.date) };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
  const upcoming = exams.filter((e) => e.daysLeft >= 0);
  if (upcoming.length === 0) return { exams, days: [], overflow: 0, perDay: 0, totalTasks: 0 };

  const examBy = new Map(exams.map((e) => [e.subjectId, e]));
  // Study days for a subject: today up to (not including) its revision days and the exam itself.
  const lastStudyDay = new Map(
    upcoming.map((e) => [e.subjectId, addDays(e.date, -1 - revisionDays(e.daysLeft))]),
  );

  // Most urgent first: furthest from ready, most board marks, earliest exam.
  const tasks = subjects
    .filter((s) => (examBy.get(s.id)?.daysLeft ?? -1) >= 0)
    .flatMap((s) =>
      s.chapters
        // Finish what was started before opening new chapters.
        .map((c) => ({ c, priority: (100 - c.score) * (1 + c.boardMarks / 5) * (c.band === "not_started" ? 1 : 2) }))
        .sort((a, b) => b.priority - a.priority || a.c.number - b.c.number)
        .flatMap(({ c, priority }) => chapterTasks(c).map((t, i) => ({ t, priority: priority - i * 0.01, exam: examBy.get(s.id)! }))),
    );

  // Interleave subjects, keeping each subject's own order (a chapter's steps in sequence) and
  // pacing each one to its own exam.
  const ordered = (() => {
    const queues = new Map<string, typeof tasks>();
    for (const x of tasks) queues.set(x.t.subjectId, [...(queues.get(x.t.subjectId) ?? []), x]);
    const out: typeof tasks = [];
    while ([...queues.values()].some((q) => q.length)) {
      const pick = [...queues.values()]
        .filter((q) => q.length)
        // The subject with the most work left for the days it has left goes next.
        .sort((a, b) => b.length / Math.max(1, b[0].exam.daysLeft) - a.length / Math.max(1, a[0].exam.daysLeft))[0];
      out.push(pick.shift()!);
    }
    return out;
  })();

  const lastExam = upcoming[upcoming.length - 1].date;
  const studyDays = Math.max(1, daysUntil(today, lastStudyDay.get(upcoming[upcoming.length - 1].subjectId)!) + 1);
  // With little to do, spread it out (at most 2 free days in a row) instead of doing it all now.
  // The subject with the least room decides.
  const room = upcoming.map((e) => {
    const n = ordered.filter((x) => x.t.subjectId === e.subjectId).length;
    return n === 0 ? Infinity : (daysUntil(today, lastStudyDay.get(e.subjectId)!) + 1) / n;
  });
  let perDay = Math.min(MAX_PER_DAY, Math.max(1, Math.ceil(ordered.length / studyDays)));
  let gap = perDay === 1 && ordered.length > 0 ? Math.min(3, Math.max(1, Math.floor(Math.min(studyDays / ordered.length, ...room)))) : 1;

  // Fill the days; if something doesn't fit, close the gaps, then add a task a day (up to 3).
  let days: PlanDay[] = [];
  let left: typeof ordered = [];
  for (;;) {
    ({ days, left } = fillDays(ordered, upcoming, lastStudyDay, today, lastExam, perDay, gap));
    if (left.length === 0 || (gap === 1 && perDay === MAX_PER_DAY)) break;
    if (gap > 1) gap--;
    else perDay++;
  }

  return { exams, days: days.slice(0, horizon), overflow: left.length, perDay, totalTasks: ordered.length };
}

type Queued = { t: PlanTask; priority: number; exam: SubjectExam };

function fillDays(
  ordered: Queued[],
  upcoming: SubjectExam[],
  lastStudyDay: Map<string, string>,
  today: string,
  lastExam: string,
  perDay: number,
  gap: number,
): { days: PlanDay[]; left: Queued[] } {
  const days: PlanDay[] = [];
  const queue = [...ordered];
  for (let day = today, n = 0; day <= lastExam; day = addDays(day, 1), n++) {
    const exams = upcoming.filter((e) => e.date === day).map((e) => e.subject);
    const revision = upcoming
      .filter((e) => day > lastStudyDay.get(e.subjectId)! && day < e.date)
      .map((e) => e.subject);
    const tasksToday: PlanTask[] = [];
    if (exams.length === 0 && n % gap === 0) {
      for (let i = 0; i < queue.length && tasksToday.length < perDay - (revision.length ? 1 : 0); ) {
        const x = queue[i];
        // Too late for this subject (it stays over), or this chapter already has a step today.
        if (day > lastStudyDay.get(x.t.subjectId)! || tasksToday.some((t) => t.chapterId === x.t.chapterId)) {
          i++;
          continue;
        }
        tasksToday.push(x.t);
        queue.splice(i, 1);
      }
    }
    days.push({ day, tasks: tasksToday, exams, revision });
  }
  return { days, left: queue };
}

/** "Mon 15 Feb" */
export function dayLabel(day: string, today?: string): string {
  if (today && day === today) return "Today";
  if (today && day === addDays(today, 1)) return "Tomorrow";
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

/** "17 Feb 2027" */
export function dateLabel(day: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

/** Week-by-week summary: which chapters each week covers. */
export function planWeeks(plan: RevisionPlan): Array<{ start: string; chapters: string[]; exams: string[]; revision: string[] }> {
  const weeks: Array<{ start: string; chapters: string[]; exams: string[]; revision: string[] }> = [];
  plan.days.forEach((d, i) => {
    if (i % 7 === 0) weeks.push({ start: d.day, chapters: [], exams: [], revision: [] });
    const w = weeks[weeks.length - 1];
    for (const t of d.tasks) {
      const name = `${t.subject} Ch ${t.number}`;
      if (!w.chapters.includes(name)) w.chapters.push(name);
    }
    for (const e of d.exams) if (!w.exams.includes(e)) w.exams.push(e);
    for (const r of d.revision) if (!w.revision.includes(r)) w.revision.push(r);
  });
  return weeks;
}
