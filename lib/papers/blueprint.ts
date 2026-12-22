/**
 * Board-style Maths papers: the CBSE question paper design, and how a paper's questions are
 * shared out between the chapters a learner picked. Pure code (no server imports) so it is
 * unit-tested.
 *
 * The design is the one in the CBSE Secondary School Examination 2026 Mathematics marking schemes
 * (241 Basic, series 430, all sets): 80 marks in 3 hours.
 *   Section A  20 multiple-choice questions × 1 mark; the last two are Assertion-Reason.
 *   Section B   5 very short answer questions × 2 marks (2 with an internal choice, "OR").
 *   Section C   6 short answer questions × 3 marks (2 with a choice).
 *   Section D   4 long answer questions × 5 marks (2 with a choice).
 *   Section E   3 case studies × 4 marks: parts (i) 1, (ii) 1, (iii) 2, and (iii) has a choice.
 * Shorter papers keep every section, with fewer questions, so a learner practises each kind.
 */

export type SectionId = "A" | "B" | "C" | "D" | "E";
export type PaperSize = 25 | 50 | 80;
export const PAPER_SIZES: PaperSize[] = [25, 50, 80];
export type PaperLevel = "standard" | "basic";

export type SectionPlan = {
  id: SectionId;
  /** Marks for each question (a case study counts as one 4-mark question). */
  marks: 1 | 2 | 3 | 4 | 5;
  count: number;
  /** Section A: how many of the questions (the last ones) are Assertion-Reason. */
  assertionReason?: number;
  /** How many questions offer an internal choice (OR). Case studies: every part (iii). */
  choices: number;
  name: string;
  /** The line a CBSE paper prints under the section heading. */
  note: string;
};

export type Blueprint = { total: PaperSize; minutes: number; sections: SectionPlan[] };

const NAMES: Record<SectionId, string> = {
  A: "Multiple choice",
  B: "Very short answer",
  C: "Short answer",
  D: "Long answer",
  E: "Case study",
};

function plan(id: SectionId, marks: SectionPlan["marks"], count: number, choices: number, assertionReason?: number): SectionPlan {
  const note =
    id === "A"
      ? `This section has ${count} multiple choice questions (MCQs) of 1 mark each.`
      : id === "E"
        ? `This section has ${count} case study based question${count === 1 ? "" : "s"} of 4 marks each.`
        : `This section has ${count} ${NAMES[id]} (${id === "B" ? "VSA" : id === "C" ? "SA" : "LA"}) type question${count === 1 ? "" : "s"} of ${marks} marks each.`;
  return { id, marks, count, choices, name: NAMES[id], note, ...(assertionReason ? { assertionReason } : {}) };
}

/** The paper for a number of marks. 80 is the board paper; 50 and 25 are scaled-down versions. */
export function blueprintFor(total: PaperSize): Blueprint {
  if (total === 80) {
    return {
      total,
      minutes: 180,
      sections: [plan("A", 1, 20, 0, 2), plan("B", 2, 5, 2), plan("C", 3, 6, 2), plan("D", 5, 4, 2), plan("E", 4, 3, 3)],
    };
  }
  if (total === 50) {
    // 12 + 8 + 12 + 10 + 8 = 50
    return {
      total,
      minutes: 120,
      sections: [plan("A", 1, 12, 0, 2), plan("B", 2, 4, 1), plan("C", 3, 4, 1), plan("D", 5, 2, 1), plan("E", 4, 2, 2)],
    };
  }
  // 6 + 4 + 6 + 5 + 4 = 25
  return {
    total: 25,
    minutes: 60,
    sections: [plan("A", 1, 6, 0, 1), plan("B", 2, 2, 1), plan("C", 3, 2, 1), plan("D", 5, 1, 1), plan("E", 4, 1, 1)],
  };
}

export function blueprintMarks(b: Blueprint): number {
  return b.sections.reduce((n, s) => n + s.marks * s.count, 0);
}

export function isPaperSize(n: number): n is PaperSize {
  return (PAPER_SIZES as number[]).includes(n);
}

// ---------------------------------------------------------------------------
// Chapter weights: CBSE unit-wise marks (theory, out of 80), shared between the unit's chapters.
// Matched on chapter titles so it works whatever order a book numbers its chapters.
// ---------------------------------------------------------------------------
type Weight = { match: RegExp; marks: number };

/** Class 10 (CBSE 2025-26/2026-27): Number Systems 6, Algebra 20, Coordinate Geometry 6,
 * Geometry 15, Trigonometry 12, Mensuration 10, Statistics & Probability 11. */
const CLASS_10: Weight[] = [
  { match: /real number/i, marks: 6 },
  { match: /polynomial/i, marks: 5 },
  { match: /linear equation/i, marks: 5 },
  { match: /quadratic/i, marks: 5 },
  { match: /arithmetic progression|progression/i, marks: 5 },
  { match: /coordinate/i, marks: 6 },
  { match: /triangle/i, marks: 8 },
  // Before "circle" and "trigonometry", which these titles also contain.
  { match: /area.*circle/i, marks: 4 },
  { match: /application.*trigonometry|heights? and distance/i, marks: 4 },
  { match: /circle/i, marks: 7 },
  { match: /trigonometr/i, marks: 8 },
  { match: /surface area|volume/i, marks: 6 },
  { match: /statistic/i, marks: 6 },
  { match: /probability/i, marks: 5 },
];

/** Class 9 (2026-27): Number Systems 7, Algebra 20, Coordinate Geometry 4, Geometry 25,
 * Mensuration 14, Statistics & Probability 10. Titles from the new NCERT book "Ganita Manjari"
 * ("The World of Numbers", "Two Variables, One Line" ...) and the older book both match. */
const CLASS_9: Weight[] = [
  { match: /world of numbers|number system|real number/i, marks: 7 },
  { match: /polynomial/i, marks: 5 },
  { match: /identit/i, marks: 5 },
  { match: /sequence|progression/i, marks: 5 },
  { match: /two variables|linear equation/i, marks: 5 },
  { match: /coordinate/i, marks: 4 },
  { match: /proposition|converse|euclid|lines? and angles?|triangle/i, marks: 9 },
  { match: /up and down|round and round|circle/i, marks: 8 },
  { match: /quadrilateral/i, marks: 8 },
  { match: /perimeter|heron|measuring space/i, marks: 6 },
  { match: /surface area|volume/i, marks: 8 },
  { match: /understanding data|statistic|\bdata\b/i, marks: 6 },
  { match: /probability|maybe/i, marks: 4 },
  { match: /algorithm/i, marks: 3 },
];

/** Typical marks for a chapter the table doesn't know (80 marks over about 14 chapters). */
const DEFAULT_WEIGHT = 5.5;

/** A chapter's share of a full board paper, from its title. */
export function chapterWeight(grade: string, title: string): number {
  const table = grade === "9" ? CLASS_9 : CLASS_10;
  return table.find((w) => w.match.test(title.trim()))?.marks ?? DEFAULT_WEIGHT;
}

// ---------------------------------------------------------------------------
// Slots: one question of the paper, with the chapter it tests.
// ---------------------------------------------------------------------------
export type Slot = {
  /** Question number on the paper, 1, 2, 3 ... as CBSE numbers them across sections. */
  number: number;
  section: SectionId;
  marks: number;
  kind: "mcq" | "assertion_reason" | "written" | "case_study";
  /** True when the question offers an internal choice (OR); for a case study, its part (iii). */
  choice: boolean;
  chapterId: string;
};

export type PaperChapter = { id: string; number: number; title: string };

/**
 * Number the paper's questions and give each one a chapter. With one chapter every question is
 * from it. With several, each chapter gets about its CBSE share of the marks: the big questions
 * (case studies, long answers) are placed first, each going to the chapter furthest below its
 * share, then the small ones fill the gaps. Every chapter gets at least one question when the
 * paper has enough.
 */
export function planSlots(b: Blueprint, chapters: PaperChapter[], grade: string): Slot[] {
  if (chapters.length === 0) return [];
  const slots: Omit<Slot, "chapterId">[] = [];
  let n = 0;
  for (const s of b.sections) {
    for (let i = 0; i < s.count; i++) {
      n++;
      const kind = s.id === "A" ? (i >= s.count - (s.assertionReason ?? 0) ? "assertion_reason" : "mcq") : s.id === "E" ? "case_study" : "written";
      // Choices go on the later questions of a section, as on the board paper.
      const choice = s.choices > 0 && i >= s.count - s.choices;
      slots.push({ number: n, section: s.id, marks: s.marks, kind, choice });
    }
  }

  const weights = chapters.map((c) => chapterWeight(grade, c.title));
  const assigned = shareOut(
    slots.map((s) => s.marks),
    weights,
    chapters.map((c) => c.number),
  );
  return slots.map((s, i) => ({ ...s, chapterId: chapters[assigned[i]].id }));
}

/**
 * Share questions (given by their marks) between groups (chapters, or Biology/Chemistry/Physics)
 * in proportion to the groups' weights. The big questions go first, each to the group furthest
 * below its share; ties go to the group listed first (lowest `order`). Every group gets at least
 * one question when there are enough. Returns the group index of each question.
 */
export function shareOut(marks: number[], weights: number[], order: number[] = weights.map((_, i) => i)): number[] {
  const total = marks.reduce((a, m) => a + m, 0);
  const sum = weights.reduce((a, w) => a + w, 0) || 1;
  const target = weights.map((w) => (total * w) / sum);
  const given = weights.map(() => 0);
  const count = weights.map(() => 0);
  const groups = weights.map((_, g) => g);

  const byMarks = marks.map((_, i) => i).sort((x, y) => marks[y] - marks[x] || x - y);
  const assigned = new Array<number>(marks.length).fill(-1);
  let left = marks.length;
  for (const i of byMarks) {
    // Groups still without a question come first while there are enough questions left for each.
    const empty = groups.filter((g) => count[g] === 0);
    const pool = empty.length > 0 && empty.length >= left ? empty : groups;
    let best = pool[0];
    for (const g of pool) {
      const gap = target[g] - given[g];
      const bestGap = target[best] - given[best];
      if (gap > bestGap + 1e-9 || (Math.abs(gap - bestGap) < 1e-9 && order[g] < order[best])) best = g;
    }
    assigned[i] = best;
    given[best] += marks[i];
    count[best] += 1;
    left--;
  }
  return assigned;
}

/** "Chapter 4" or "Chapters 1, 2 and 5" for a paper's title. */
export function chaptersLabel(numbers: number[]): string {
  const sorted = [...numbers].sort((a, b) => a - b);
  if (sorted.length === 1) return `Chapter ${sorted[0]}`;
  return `Chapters ${sorted.slice(0, -1).join(", ")} and ${sorted[sorted.length - 1]}`;
}

/** The fixed options of an Assertion-Reason question, as printed on CBSE papers. */
export const ASSERTION_REASON_OPTIONS = [
  "Both Assertion (A) and Reason (R) are true, and Reason (R) is the correct explanation of Assertion (A).",
  "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
  "Assertion (A) is true, but Reason (R) is false.",
  "Assertion (A) is false, but Reason (R) is true.",
] as const;

/** General instructions printed on the paper, in the board's words. */
export function generalInstructions(b: Blueprint): string[] {
  const s = Object.fromEntries(b.sections.map((x) => [x.id, x])) as Record<SectionId, SectionPlan>;
  const count = b.sections.reduce((n, x) => n + x.count, 0);
  const choices = b.sections.filter((x) => x.id !== "E" && x.choices > 0);
  return [
    `This question paper has ${count} questions. All questions are compulsory.`,
    `It is divided into five sections: A, B, C, D and E.`,
    `Section A: questions 1 to ${s.A.count} are multiple choice questions of 1 mark each${s.A.assertionReason ? ` (the last ${s.A.assertionReason === 1 ? "one is an Assertion-Reason question" : `${s.A.assertionReason} are Assertion-Reason questions`})` : ""}.`,
    `Section B: ${s.B.count} very short answer questions of 2 marks each.`,
    `Section C: ${s.C.count} short answer questions of 3 marks each.`,
    `Section D: ${s.D.count} long answer question${s.D.count === 1 ? "" : "s"} of 5 marks each.`,
    `Section E: ${s.E.count} case study based question${s.E.count === 1 ? "" : "s"} of 4 marks each, in parts (i), (ii) and (iii).`,
    `There is an internal choice (OR) in ${choices.map((x) => `${x.choices} question${x.choices === 1 ? "" : "s"} of Section ${x.id}`).join(", ")}, and in part (iii) of each case study. Answer only one of the two.`,
    "Show your working. Marks are given for each correct step, even when the final answer is wrong.",
  ];
}
