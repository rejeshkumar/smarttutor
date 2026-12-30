/**
 * Board-style Science papers. Pure code (no server imports) so it is unit-tested.
 *
 * The design is the one in the CBSE Secondary School Examination 2026 Science (086) marking
 * schemes, series 31 (31/1 to 31/5, all sets, and 31-B): 80 marks in 3 hours, 39 questions, in
 * three sections by subject. Each section runs MCQs, then Assertion-Reason, then 2-, 3-mark,
 * a 4-mark case-based question and a 5-mark long answer:
 *   Section A  Biology   (Q1-16, 30 marks)  7 MCQ + 2 A-R, 3 × 2 (one OR), 2 × 3, case 4 (part (c) OR), 5 (OR)
 *   Section B  Chemistry (Q17-29, 25 marks) 7 MCQ + 1 A-R, 1 × 2, 2 × 3 (one OR), case 4 (part (c) OR), 5 (OR)
 *   Section C  Physics   (Q30-39, 25 marks) 2 MCQ + 1 A-R, 2 × 2 (one OR), 3 × 3, case 4 (part (c) OR), 5 (OR)
 *
 * Papers on fewer chapters keep the board's mix of question types for their size (25, 50 or 80
 * marks) and share them between the subjects the chapters belong to.
 */
import { shareOut, type PaperChapter, type PaperSize, type SectionId, type Slot } from "./blueprint";

export type Discipline = "biology" | "chemistry" | "physics";
export const DISCIPLINES: Discipline[] = ["biology", "chemistry", "physics"];
export const DISCIPLINE_NAMES: Record<Discipline, string> = { biology: "Biology", chemistry: "Chemistry", physics: "Physics" };

// ---------------------------------------------------------------------------
// Chapters: which subject each belongs to, and its share of a full paper (marks out of 80).
// Matched on titles, so it works whatever order a book numbers its chapters.
// ---------------------------------------------------------------------------
type ChapterRule = { match: RegExp; discipline: Discipline; marks: number };

/** Class 10 NCERT Science (2026-27). CBSE 2026: Biology 30, Chemistry 25, Physics 25. */
const CLASS_10: ChapterRule[] = [
  { match: /chemical reaction/i, discipline: "chemistry", marks: 6 },
  { match: /acids?,? bases?/i, discipline: "chemistry", marks: 7 },
  { match: /metals? and non/i, discipline: "chemistry", marks: 6 },
  { match: /carbon/i, discipline: "chemistry", marks: 6 },
  { match: /life process/i, discipline: "biology", marks: 7 },
  { match: /control and co/i, discipline: "biology", marks: 6 },
  { match: /reproduc/i, discipline: "biology", marks: 6 },
  { match: /heredity|evolution/i, discipline: "biology", marks: 6 },
  { match: /our environment|management of natural/i, discipline: "biology", marks: 5 },
  { match: /human eye|colourful world/i, discipline: "physics", marks: 5 },
  { match: /light|reflection|refraction/i, discipline: "physics", marks: 7 },
  { match: /magnet/i, discipline: "physics", marks: 6 },
  { match: /electric/i, discipline: "physics", marks: 7 },
];

/** Class 9 NCERT Science "Exploration" (2026-27), and the older Class 9 book's titles. */
const CLASS_9: ChapterRule[] = [
  // Chapter 1 is about how scientists work (measuring, experimenting): set with Physics.
  { match: /exploration|world of secondary science/i, discipline: "physics", marks: 3 },
  { match: /\bcell|fundamental unit/i, discipline: "biology", marks: 6 },
  { match: /tissue/i, discipline: "biology", marks: 6 },
  { match: /reproduc/i, discipline: "biology", marks: 6 },
  { match: /diversity|classification|patterns in life/i, discipline: "biology", marks: 6 },
  { match: /earth as a system|food resources|natural resources/i, discipline: "biology", marks: 6 },
  { match: /mixture|is matter around us pure/i, discipline: "chemistry", marks: 7 },
  { match: /atom|molecule|matter/i, discipline: "chemistry", marks: 7 },
  { match: /force|laws of motion/i, discipline: "physics", marks: 7 },
  { match: /motion/i, discipline: "physics", marks: 6 },
  { match: /work|energy|machine/i, discipline: "physics", marks: 6 },
  { match: /gravitation/i, discipline: "physics", marks: 6 },
  { match: /sound/i, discipline: "physics", marks: 6 },
];

/** Words that place a chapter neither table knows. */
const KEYWORDS: Array<{ match: RegExp; discipline: Discipline }> = [
  { match: /life|living|cell|tissue|plant|animal|organism|human body|health|disease|food|nutrition|heredity|reproduc|environment|ecosystem|diversity/i, discipline: "biology" },
  { match: /matter|atom|molecule|element|compound|reaction|acid|base|salt|metal|carbon|mixture|substance|periodic/i, discipline: "chemistry" },
  { match: /motion|force|gravit|energy|work|sound|wave|light|electric|magnet|heat|pressure|lens|mirror/i, discipline: "physics" },
];

/** Typical marks for a chapter the tables don't know (80 marks over 13 chapters). */
const DEFAULT_WEIGHT = 6;

export function scienceChapter(grade: string, title: string): { discipline: Discipline; marks: number } {
  const t = title.trim();
  const table = grade === "9" ? CLASS_9 : CLASS_10;
  const hit = table.find((r) => r.match.test(t)) ?? (grade === "9" ? CLASS_10 : CLASS_9).find((r) => r.match.test(t));
  if (hit) return { discipline: hit.discipline, marks: hit.marks };
  const word = KEYWORDS.find((k) => k.match.test(t));
  return { discipline: word?.discipline ?? "biology", marks: DEFAULT_WEIGHT };
}

// ---------------------------------------------------------------------------
// The paper's design
// ---------------------------------------------------------------------------
/** The questions of one kind in a section, in board order. */
type Kind = "mcq" | "assertion_reason" | "vsa" | "sa" | "case_study" | "la";
const KIND_ORDER: Kind[] = ["mcq", "assertion_reason", "vsa", "sa", "case_study", "la"];
const KIND_MARKS: Record<Kind, 1 | 2 | 3 | 4 | 5> = { mcq: 1, assertion_reason: 1, vsa: 2, sa: 3, case_study: 4, la: 5 };
type Counts = Record<Kind, number>;

/** The board paper, subject by subject (2026, all sets). */
const BOARD: Record<Discipline, Counts & { choiceOn: "vsa" | "sa" }> = {
  biology: { mcq: 7, assertion_reason: 2, vsa: 3, sa: 2, case_study: 1, la: 1, choiceOn: "vsa" },
  chemistry: { mcq: 7, assertion_reason: 1, vsa: 1, sa: 2, case_study: 1, la: 1, choiceOn: "sa" },
  physics: { mcq: 2, assertion_reason: 1, vsa: 2, sa: 3, case_study: 1, la: 1, choiceOn: "vsa" },
};

/** The mix of questions for each size of paper: the board's mix (80), and two smaller ones. */
const MIX: Record<PaperSize, Counts> = {
  // 16 + 4 + 12 + 21 + 12 + 15 = 80
  80: { mcq: 16, assertion_reason: 4, vsa: 6, sa: 7, case_study: 3, la: 3 },
  // 10 + 2 + 8 + 12 + 8 + 10 = 50
  50: { mcq: 10, assertion_reason: 2, vsa: 4, sa: 4, case_study: 2, la: 2 },
  // 5 + 1 + 4 + 6 + 4 + 5 = 25
  25: { mcq: 5, assertion_reason: 1, vsa: 2, sa: 2, case_study: 1, la: 1 },
};
const MINUTES: Record<PaperSize, number> = { 80: 180, 50: 120, 25: 60 };

export type ScienceSection = { id: SectionId; discipline: Discipline; name: string; marks: number; questions: number; counts: Counts };
export type SciencePlan = { total: PaperSize; minutes: number; sections: ScienceSection[]; slots: Slot[] };

const LETTERS: SectionId[] = ["A", "B", "C"];

/**
 * Plan a Science paper: which subject sections it has, the questions in each (numbered across
 * the paper as CBSE does), and the chapter each question tests. A full paper on chapters from all
 * three subjects is the board paper exactly; any other paper keeps the board's mix for its size
 * and shares the questions between the subjects by the chapters' CBSE weight.
 */
export function planScience(total: PaperSize, chapters: PaperChapter[], grade: string): SciencePlan {
  const info = chapters.map((c) => ({ chapter: c, ...scienceChapter(grade, c.title) }));
  const present = DISCIPLINES.filter((d) => info.some((x) => x.discipline === d));
  if (present.length === 0) return { total, minutes: MINUTES[total], sections: [], slots: [] };

  const counts = new Map<Discipline, Counts>();
  const choiceOn = new Map<Discipline, "vsa" | "sa">();
  if (total === 80 && present.length === 3) {
    for (const d of present) {
      const { choiceOn: on, ...c } = BOARD[d];
      counts.set(d, c);
      choiceOn.set(d, on);
    }
  } else {
    // Share each kind of question between the subjects, big questions first.
    const mix = MIX[total];
    const questions: Kind[] = [];
    for (const k of [...KIND_ORDER].reverse()) for (let i = 0; i < mix[k]; i++) questions.push(k);
    const weights = present.map((d) => info.filter((x) => x.discipline === d).reduce((n, x) => n + x.marks, 0));
    const owner = shareOut(
      questions.map((k) => KIND_MARKS[k]),
      weights,
    );
    for (const d of present) counts.set(d, { mcq: 0, assertion_reason: 0, vsa: 0, sa: 0, case_study: 0, la: 0 });
    questions.forEach((k, i) => counts.get(present[owner[i]])![k]++);
    for (const d of present) choiceOn.set(d, counts.get(d)!.sa > 0 ? "sa" : "vsa");
  }

  const sections: ScienceSection[] = [];
  const slots: Slot[] = [];
  let number = 0;
  present.forEach((d, s) => {
    const id = LETTERS[s];
    const c = counts.get(d)!;
    const mine = info.filter((x) => x.discipline === d);
    const sectionSlots: Omit<Slot, "chapterId">[] = [];
    for (const k of KIND_ORDER) {
      for (let i = 0; i < c[k]; i++) {
        number++;
        const last = i === c[k] - 1;
        sectionSlots.push({
          number,
          section: id,
          marks: KIND_MARKS[k],
          kind: k === "mcq" || k === "assertion_reason" || k === "case_study" ? k : "written",
          // OR choices: every long answer, part (c) of every case, and the last 2- or 3-mark question.
          choice: k === "la" || k === "case_study" || (k === choiceOn.get(d) && last),
        });
      }
    }
    // Questions within the section go to its chapters by their CBSE weight.
    const owner = shareOut(
      sectionSlots.map((x) => x.marks),
      mine.map((x) => x.marks),
      mine.map((x) => x.chapter.number),
    );
    sectionSlots.forEach((x, i) => slots.push({ ...x, chapterId: mine[owner[i]].chapter.id }));
    const marks = sectionSlots.reduce((n, x) => n + x.marks, 0);
    sections.push({ id, discipline: d, name: DISCIPLINE_NAMES[d], marks, questions: sectionSlots.length, counts: c });
  });
  return { total, minutes: MINUTES[total], sections, slots };
}

/** "7 MCQ, 2 A-R, 3 × 2, 2 × 3, 1 case, 1 × 5" for a section. */
export function sectionSummary(c: Counts): string {
  const parts = [
    c.mcq ? `${c.mcq} MCQ` : "",
    c.assertion_reason ? `${c.assertion_reason} A-R` : "",
    c.vsa ? `${c.vsa} × 2` : "",
    c.sa ? `${c.sa} × 3` : "",
    c.case_study ? `${c.case_study} case` : "",
    c.la ? `${c.la} × 5` : "",
  ];
  return parts.filter(Boolean).join(", ");
}

/** The mix of a paper of this size, for the paper maker (before chapters are picked). */
export function scienceMixSummary(total: PaperSize): string {
  return sectionSummary(MIX[total]);
}

/** General instructions printed on the paper, in the board's words (2026 Science). */
export function scienceInstructions(plan: { sections: Pick<ScienceSection, "id" | "name" | "marks" | "questions">[] }): string[] {
  const count = plan.sections.reduce((n, s) => n + s.questions, 0);
  const ranges: string[] = [];
  let first = 1;
  for (const s of plan.sections) {
    ranges.push(`Section ${s.id}, ${s.name}: questions ${first} to ${first + s.questions - 1} (${s.marks} marks)`);
    first += s.questions;
  }
  const letters = plan.sections.map((s) => s.id);
  const sectionWord =
    letters.length === 1 ? `one section, ${letters[0]}` : `${letters.length} sections: ${letters.slice(0, -1).join(", ")} and ${letters[letters.length - 1]}`;
  return [
    `This question paper has ${count} questions. All questions are compulsory.`,
    `It is divided into ${sectionWord}. ${ranges.join("; ")}.`,
    "In each section, questions are multiple choice and Assertion-Reason (1 mark), very short answer (2 marks), short answer (3 marks), case-based (4 marks, in parts) and long answer (5 marks).",
    "There is an internal choice (OR) in some questions, in part (iii) of each case-based question, and in each long answer question. Answer only one of the two.",
    "Answer to the point. Write balanced chemical equations, units in numericals, and describe or draw neat labelled diagrams where asked.",
  ];
}
