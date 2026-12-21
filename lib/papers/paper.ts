import { z } from "zod";
import { MarkingPoints, type MarkingPoint } from "@/lib/exam/paper";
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
export type BoardPaper = { cases: PaperCase[]; items: PaperItem[] };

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
const Paper = z.object({ cases: z.array(Case).default([]), items: z.array(Item) });

export function parsePaper(raw: unknown): BoardPaper {
  const p = Paper.safeParse(raw);
  return p.success ? p.data : { cases: [], items: [] };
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

/** Sections in order, each with its questions and case studies. */
export function groupBySection(paper: { items: PaperItem[]; cases: PaperCase[] }) {
  const ids: SectionId[] = ["A", "B", "C", "D", "E"];
  return ids
    .map((id) => {
      const items = paper.items.filter((i) => i.section === id);
      const numbers = [...new Set(items.map((i) => i.number))];
      return {
        id,
        items,
        marks: items.reduce((n, i) => n + i.marks, 0),
        questions: numbers.length,
        cases: id === "E" ? paper.cases.filter((c) => numbers.includes(c.number)) : [],
      };
    })
    .filter((s) => s.items.length > 0);
}

/** Total marks of the questions on the paper (a check that the AI's paper adds up). */
export function paperMarks(items: PaperItem[]): number {
  return items.reduce((n, i) => n + i.marks, 0);
}

/** How many new papers one learner may have made per day (each costs an AI request). */
export const PAPERS_PER_DAY = 5;
