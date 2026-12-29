import { z } from "zod";

/**
 * Chapter tests (exam mode): shared shapes and the pure rules (marking points, scores, grades),
 * kept free of server code so they are unit-tested.
 *
 * Paper format, like a CBSE school chapter test: Section A 5 MCQs × 1 mark, Section B 3 × 2 marks,
 * Section C 2 × 3 marks, Section D 2 × 4 marks = 25 marks in 45 minutes. Chapters with fewer
 * questions get a shorter paper (see exam_blueprint() and start_chapter_exam() in migration 0014).
 */
export const EXAM_BLUEPRINT = [
  { marks: 1, wanted: 5, section: "A", label: "Multiple choice" },
  { marks: 2, wanted: 3, section: "B", label: "Short answer" },
  { marks: 3, wanted: 2, section: "C", label: "Short answer" },
  { marks: 4, wanted: 2, section: "D", label: "Long answer" },
] as const;

/** Written questions the AI keeps ready per chapter, so each try gets a different paper. */
export const WRITTEN_POOL_TARGET: Record<2 | 3 | 4, number> = { 2: 6, 3: 5, 4: 4 };

/** Rough length to aim for, shown to the learner under each written question. */
export function answerHint(marks: number): string {
  if (marks <= 2) return "About 2 to 3 sentences";
  if (marks === 3) return "About 3 to 5 sentences or steps";
  return "About 5 to 8 sentences or steps; a labelled diagram description helps";
}

export type MarkingPoint = { point: string; marks: number };

export const MarkingPoints = z.array(z.object({ point: z.string().trim().min(1).max(500), marks: z.number().positive().max(5) })).min(1).max(12);

/**
 * Make a marking scheme add up to the question's marks: round each point to halves, then take
 * the difference off (or add it to) the last points. Returns null when nothing usable is left.
 */
export function fitMarkingPoints(points: MarkingPoint[], marks: number): MarkingPoint[] | null {
  const usable = points
    .map((p) => ({ point: p.point.trim(), marks: Math.round(Math.max(0, p.marks) * 2) / 2 }))
    .filter((p) => p.point && p.marks > 0)
    .slice(0, 8);
  if (usable.length === 0) return null;
  let diff = marks - usable.reduce((n, p) => n + p.marks, 0);
  if (diff > 0) {
    usable[usable.length - 1].marks += diff;
    diff = 0;
  }
  for (let i = usable.length - 1; diff < 0 && i >= 0; i--) {
    const take = Math.min(usable[i].marks - 0.5, -diff);
    usable[i].marks -= take;
    diff += take;
  }
  if (diff !== 0) return null;
  return usable;
}

/** Parse marking points saved in the database. */
export function parseMarkingPoints(raw: unknown): MarkingPoint[] {
  const parsed = MarkingPoints.safeParse(raw);
  return parsed.success ? parsed.data : [];
}

/** "1 | Defines work" lines (admin edit form) to marking points, and back. */
export function markingPointsFromLines(text: string): MarkingPoint[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^(\d+(?:\.5)?)\s*(?:marks?)?\s*[|:\-–]\s*(.+)$/i);
      return m ? { marks: Number(m[1]), point: m[2].trim() } : { marks: 1, point: line };
    });
}
export function markingPointsToLines(points: MarkingPoint[]): string {
  return points.map((p) => `${p.marks} | ${p.point}`).join("\n");
}

/** One written answer's marks, as saved in exam_attempts.marking. */
export type WrittenMark = {
  awarded: number;
  points: Array<{ awarded: number; comment: string | null }>;
  feedback: string | null;
  /** For a handwritten answer: what the AI read in the photos. */
  transcript?: string | null;
  /** "home": the learner or a parent gave these marks with the marking steps. Missing: marked by AI. */
  by?: "home";
};
export type Marking = Record<string, WrittenMark>;

const WrittenMarkSchema = z.object({
  awarded: z.number(),
  points: z.array(z.object({ awarded: z.number(), comment: z.string().nullable() })),
  feedback: z.string().nullable(),
  transcript: z.string().nullish(),
  by: z.literal("home").optional().catch(undefined),
});
export function parseMarking(raw: unknown): Marking {
  if (!raw || typeof raw !== "object") return {};
  const out: Marking = {};
  for (const [id, v] of Object.entries(raw)) {
    const p = WrittenMarkSchema.safeParse(v);
    if (p.success) out[id] = p.data;
  }
  return out;
}

/**
 * Turn the AI's per-point marks into a safe mark: each point is clamped to 0..its marks and
 * rounded to halves, so no answer can get more than the scheme allows.
 */
export function settleMark(scheme: MarkingPoint[], awarded: Array<{ awarded: number; comment: string | null } | undefined>, feedback: string | null): WrittenMark {
  const points = scheme.map((p, i) => {
    const a = awarded[i];
    const value = a && Number.isFinite(a.awarded) ? Math.round(Math.min(p.marks, Math.max(0, a.awarded)) * 2) / 2 : 0;
    return { awarded: value, comment: a?.comment?.trim() || null };
  });
  return { awarded: points.reduce((n, p) => n + p.awarded, 0), points, feedback: feedback?.trim() || null };
}

/** A blank answer gets 0 without asking the AI. */
export function blankMark(scheme: MarkingPoint[]): WrittenMark {
  return { awarded: 0, points: scheme.map(() => ({ awarded: 0, comment: null })), feedback: "No answer was written." };
}

export function isBlankAnswer(text: unknown): boolean {
  return typeof text !== "string" || text.replace(/\s+/g, "").length < 3;
}

/** Percent, rounded, for headlines. */
export function percent(score: number, total: number): number {
  return total > 0 ? Math.round((score / total) * 100) : 0;
}

/** CBSE-style grade band from a percent (A1 91-100, A2 81-90, ... E below 33). */
export function gradeBand(pct: number): string {
  if (pct >= 91) return "A1";
  if (pct >= 81) return "A2";
  if (pct >= 71) return "B1";
  if (pct >= 61) return "B2";
  if (pct >= 51) return "C1";
  if (pct >= 41) return "C2";
  if (pct >= 33) return "D";
  return "E";
}

/** "12.5" or "12": marks as a school paper writes them. */
export function formatMarks(n: number | null | undefined): string {
  if (n === null || n === undefined) return "–";
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** The paper as start_chapter_exam() returns it. */
export type PaperQuestion =
  | { id: string; kind: "mcq"; marks: 1; prompt: string; options: string[] }
  | { id: string; kind: "written"; marks: number; prompt: string };
export type Paper = {
  attempt_id: string;
  started_at: string;
  submitted_at: string | null;
  duration_minutes: number;
  total_marks: number;
  answers: Record<string, number | string>;
  questions: PaperQuestion[];
};

/** Group a paper's questions into school-style sections A to D, numbering questions 1, 2, 3... */
export function paperSections(questions: PaperQuestion[]) {
  let n = 0;
  return EXAM_BLUEPRINT.map((b) => ({
    ...b,
    questions: questions.filter((q) => q.marks === b.marks).map((q) => ({ q, number: ++n })),
  })).filter((s) => s.questions.length > 0);
}

/** Seconds left on the clock (never below 0). */
export function secondsLeft(startedAt: string, minutes: number, now: number): number {
  return Math.max(0, Math.floor((Date.parse(startedAt) + minutes * 60_000 - now) / 1000));
}

export function clock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
