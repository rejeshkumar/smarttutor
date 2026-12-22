import { z } from "zod";
import { MarkingPoints, blankMark, isBlankAnswer, settleMark, type Marking, type MarkingPoint } from "@/lib/exam/paper";
import type { SectionId } from "./blueprint";

/** One question (or one part of a case study) as the learner sees it: no answers. */
export type PaperItem = {
  /** "q7", or "q36ii" for part (ii) of case study 36. */
  id: string;
  number: number;
  part: "i" | "ii" | "iii" | null;
  section: SectionId;
  kind: "mcq" | "assertion_reason" | "written";
  marks: number;
  /** The chapter number it tests. */
  chapter: number;
  prompt: string;
  options: string[] | null;
  /** The other question of an internal choice (OR), when there is one. */
  or_prompt: string | null;
};
export type PaperCase = { number: number; title: string; stem: string };
/**
 * How the paper is laid out, saved with Science papers (Maths papers made before Science came
 * have none and use the Maths section names): each section's name, and the general instructions.
 */
export type PaperLayout = {
  style: "maths" | "science";
  sections: Array<{ id: SectionId; name: string }>;
  instructions: string[];
};
export type BoardPaper = {
  cases: PaperCase[];
  items: PaperItem[];
  layout?: PaperLayout;
  /** Ids of the saved questions it was made from (lib/papers/bank); missing on papers written by AI. */
  bank?: string[];
};

export type WrittenKey = {
  model_answer: string;
  marking_points: MarkingPoint[];
  or: { model_answer: string; marking_points: MarkingPoint[] } | null;
};
export type McqKey = { correct_option: number; explanation: string | null };
export type PaperKey = Record<string, McqKey | WrittenKey>;

export function isWrittenKey(k: McqKey | WrittenKey | undefined): k is WrittenKey {
  return Boolean(k && "model_answer" in k);
}

/** The paper as open_board_style_paper() returns it. */
export type PaperView = {
  id: string;
  title: string;
  level: "standard" | "basic";
  total_marks: number;
  duration_minutes: number;
  started_at: string | null;
  submitted_at: string | null;
  answers: Record<string, number | string>;
  cases: PaperCase[];
  items: PaperItem[];
};

const Item = z.object({
  id: z.string(),
  number: z.number(),
  part: z.enum(["i", "ii", "iii"]).nullable(),
  section: z.enum(["A", "B", "C", "D", "E"]),
  kind: z.enum(["mcq", "assertion_reason", "written"]),
  marks: z.number(),
  chapter: z.number(),
  prompt: z.string(),
  options: z.array(z.string()).nullable(),
  or_prompt: z.string().nullable(),
});
const Case = z.object({ number: z.number(), title: z.string(), stem: z.string() });
const Layout = z.object({
  style: z.enum(["maths", "science"]),
  sections: z.array(z.object({ id: z.enum(["A", "B", "C", "D", "E"]), name: z.string() })),
  instructions: z.array(z.string()),
});
const Paper = z.object({ cases: z.array(Case).default([]), items: z.array(Item), layout: Layout.optional().catch(undefined), bank: z.array(z.string()).optional().catch(undefined) });

export function parsePaper(raw: unknown): BoardPaper {
  const p = Paper.safeParse(raw);
  if (!p.success) return { cases: [], items: [] };
  const { layout, bank, ...rest } = p.data;
  return { ...rest, ...(layout ? { layout } : {}), ...(bank ? { bank } : {}) };
}

/** The Maths section names, as CBSE prints them. */
export const MATHS_SECTION_NAMES: Record<SectionId, string> = {
  A: "Multiple choice",
  B: "Very short answer",
  C: "Short answer",
  D: "Long answer",
  E: "Case study",
};

/** A section's name on this paper: "Biology" on a Science paper, "Short answer" on a Maths one. */
export function sectionName(layout: PaperLayout | undefined, id: SectionId): string {
  return layout?.sections.find((s) => s.id === id)?.name ?? MATHS_SECTION_NAMES[id];
}

const KeyEntry = z.union([
  z.object({ correct_option: z.number(), explanation: z.string().nullable() }),
  z.object({
    model_answer: z.string(),
    marking_points: MarkingPoints,
    or: z.object({ model_answer: z.string(), marking_points: MarkingPoints }).nullable(),
  }),
]);
export function parseKey(raw: unknown): PaperKey {
  if (!raw || typeof raw !== "object") return {};
  const out: PaperKey = {};
  for (const [id, v] of Object.entries(raw)) {
    const p = KeyEntry.safeParse(v);
    if (p.success) out[id] = p.data;
  }
  return out;
}

/** Answers key for which side of an OR question was answered ("A" or "B"). */
export function orKey(id: string): string {
  return `${id}#or`;
}

/** Which question of an internal choice the learner answered: the OR one only when they picked it. */
export function answeredOr(answers: Record<string, unknown>, id: string): boolean {
  return answers[orKey(id)] === "B";
}

/** "Q36 (ii)" or "Q7": how the paper names a question. */
export function itemLabel(item: Pick<PaperItem, "number" | "part">): string {
  return item.part ? `Q${item.number} (${item.part})` : `Q${item.number}`;
}

/** One question on the paper as it is printed: a single question, or a case study with its parts. */
export type PaperBlock = { number: number; items: PaperItem[]; case: PaperCase | null };

/**
 * Sections in order, each with its questions and case studies. On a Maths paper the case studies
 * are all in Section E; on a Science paper each subject's section has its own case.
 */
export function groupBySection(paper: { items: PaperItem[]; cases: PaperCase[]; layout?: PaperLayout }) {
  const ids: SectionId[] = ["A", "B", "C", "D", "E"];
  return ids
    .map((id) => {
      const items = paper.items.filter((i) => i.section === id);
      const numbers = [...new Set(items.map((i) => i.number))];
      const blocks: PaperBlock[] = numbers.map((n) => {
        const parts = items.filter((i) => i.number === n);
        const isCase = parts.some((i) => i.part !== null);
        return { number: n, items: parts, case: isCase ? (paper.cases.find((c) => c.number === n) ?? null) : null };
      });
      return {
        id,
        name: sectionName(paper.layout, id),
        items,
        blocks,
        marks: items.reduce((n, i) => n + i.marks, 0),
        questions: numbers.length,
        cases: paper.cases.filter((c) => numbers.includes(c.number)),
      };
    })
    .filter((s) => s.items.length > 0);
}

/** Total marks of the questions on the paper (a check that the AI's paper adds up). */
export function paperMarks(items: PaperItem[]): number {
  return items.reduce((n, i) => n + i.marks, 0);
}

/** How many new papers one learner may have made by AI per day (each costs an AI request). */
export const PAPERS_PER_DAY = 5;
/** The same for papers from the saved question bank, which are free: only there to stop runaway tapping. */
export const BANK_PAPERS_PER_DAY = 20;

/**
 * Marks given at home, with the marking steps, instead of by AI: the learner or a parent gives
 * each step of each written answer its marks. Every step is held to its own marks (in halves),
 * and a blank answer gets 0 whatever was sent.
 */
export function settleHomeMarks(
  paper: Pick<BoardPaper, "items">,
  key: PaperKey,
  answers: Record<string, unknown>,
  photos: Record<string, string[]>,
  given: Record<string, number[]>,
): Marking {
  const marking: Marking = {};
  for (const item of paper.items) {
    const k = key[item.id];
    if (item.kind !== "written" || !isWrittenKey(k)) continue;
    const scheme = (item.or_prompt !== null && answeredOr(answers, item.id) && k.or ? k.or : k).marking_points;
    const blank = isBlankAnswer(answers[item.id]) && !(photos[item.id]?.length > 0);
    const steps = given[item.id] ?? [];
    marking[item.id] = {
      ...(blank ? blankMark(scheme) : settleMark(scheme, steps.map((awarded) => ({ awarded, comment: null })), null)),
      by: "home",
    };
  }
  return marking;
}

/** True when the written answers were marked at home, not by AI: those marks can be changed. */
export function markedAtHome(marking: Marking): boolean {
  const all = Object.values(marking);
  return all.length > 0 && all.every((m) => m.by === "home");
}
