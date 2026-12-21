import "server-only";
import { z } from "zod";
import { ASSERTION_REASON_OPTIONS, type PaperLevel, type SectionId, type Slot } from "@/lib/papers/blueprint";
import { fitMarkingPoints, type MarkingPoint } from "@/lib/exam/paper";
import { MATHS_NOTATION_RULE } from "@/lib/exam/subject-style";
import type { BoardPaper, PaperCase, PaperItem, PaperKey } from "@/lib/papers/paper";
import { AiProviderError, type AiProvider } from "./types";

/**
 * Writing a board-style Maths paper. The paper is split into four requests that run at the same
 * time (Section A; Sections B and C; Section D; Section E) so a full 80-mark paper comes back in
 * about the time of one. Each reply is checked: wrong option counts, a marking scheme that can't
 * add up to the question's marks, a missing OR question. Questions that fail are asked for once
 * more; if any are still missing the paper isn't made.
 */

export type PaperContext = {
  board: string;
  grade: string;
  subject: string;
  textbook: string;
  level: PaperLevel;
  chapters: Array<{ id: string; number: number; title: string; sections: string[] }>;
};

// ---------------------------------------------------------------------------
// Instructions
// ---------------------------------------------------------------------------
function levelRule(ctx: PaperContext): string {
  if (ctx.grade === "10" && ctx.level === "basic") {
    return `This is the Mathematics BASIC paper (code 241). About 75% of marks test remembering and understanding, 15% applying and 10% analysing. Keep questions direct and close to NCERT textbook examples and exercises; numbers small and friendly; word problems in one familiar setting.`;
  }
  return `This is the Mathematics ${ctx.grade === "10" ? "STANDARD paper (code 041)" : "paper"}. About 54% of marks test remembering and understanding, 24% applying and 22% analysing, evaluating and creating, like CBSE competency-based questions. Include a few questions that make the student think (unfamiliar context, two ideas together), as the board paper does.`;
}

export function paperRules(ctx: PaperContext): string {
  const syllabus = ctx.chapters
    .map((c) => `- Chapter ${c.number}: ${c.title}${c.sections.length ? ` (topics: ${c.sections.join("; ")})` : ""}`)
    .join("\n");
  return `You are a CBSE paper setter writing the ${ctx.board} Class ${ctx.grade} Mathematics board examination paper, exactly the way the board sets it (as in the 2025 and 2026 papers and their marking schemes). The textbook is NCERT "${ctx.textbook}".
${levelRule(ctx)}

Chapters this paper covers (use only these; each question says which chapter it must test):
${syllabus}

How CBSE Maths board questions look:
- Every question is a problem to solve: find, calculate, solve, simplify, evaluate, prove, show that, verify, factorise, form the equation. Never ask to define, explain, describe or about history.
- Use your own numbers that work out cleanly. NCERT example/exercise and exemplar style is right, but don't copy a textbook question word for word.
- Students answer on a phone or on paper with a photo, and the paper has no pictures: when a question needs a figure, describe it fully in words (for example "In △ABC, D and E are points on AB and AC such that DE ∥ BC, AD = 2 cm ..."), never "in the given figure".
- ${MATHS_NOTATION_RULE}
- Check every answer yourself before you write it. The numbers must give exactly the answer you state.

Marking schemes, the CBSE way ("value points"): each point is a step an examiner looks for, with its marks in whole or half marks, and the points add up exactly to the question's marks. For example "Correct formula/identity ½", "Correct substitution 1", "Correct simplification 1", "Correct final answer ½"; for a proof: "Correct figure/given/to prove ½", each key step, and the conclusion with reason; for a table (statistics): "Correct table 2". model_answer: the full working a full-marks student would write.`;
}

function slotLines(slots: Slot[], ctx: PaperContext): string {
  const chapterOf = (id: string) => ctx.chapters.find((c) => c.id === id);
  return slots
    .map((s) => {
      const c = chapterOf(s.chapterId);
      const what =
        s.kind === "mcq"
          ? "multiple choice, 1 mark"
          : s.kind === "assertion_reason"
            ? "Assertion-Reason, 1 mark"
            : s.kind === "case_study"
              ? `case study, 4 marks${s.choice ? ", part (iii) with an OR question" : ""}`
              : `${s.marks} marks${s.choice ? ", with an internal choice: write an OR question too" : ""}`;
      return `- Q${s.number}: ${what}, from Chapter ${c?.number}: ${c?.title}`;
    })
    .join("\n");
}

const SECTION_A_RULES = `Section A, multiple choice (1 mark each):
- Each question has exactly 4 options and one right answer. Most make the student work something out; wrong options are the answers that common mistakes give.
- working: solve it briefly first (this is not shown to the student), then write the options so exactly one is right, and give correct_option (0 = first option).
- explanation: one or two lines of working the student sees after the paper.
- Assertion-Reason questions: prompt is two lines, "Assertion (A): ..." and "Reason (R): ...". Leave options as an empty list; the paper prints the standard four options:
  0 = Both A and R are true and R is the correct explanation of A.
  1 = Both A and R are true but R is not the correct explanation of A.
  2 = A is true but R is false.
  3 = A is false but R is true.
  Vary which one is right.`;

const WRITTEN_RULES = `Written questions:
- 2 marks (Section B, very short answer): one or two steps.
- 3 marks (Section C, short answer): two or three steps, a short proof (for example prove that a number is irrational, a tangent property) or a short word problem.
- 5 marks (Section D, long answer): a full problem, as on the board paper: a word problem leading to a quadratic or a pair of linear equations, a theorem proof (Basic Proportionality Theorem, tangents), a two-part similarity proof, mean/median/mode from a grouped table, area of a combination of figures, surface area and volume of a combined solid, heights and distances. Parts (i) and (ii) are fine.
- A question "with an internal choice" also gets or_question: a different question of the same marks and difficulty, often from another topic of the same chapter, with its own model answer and marking scheme. Other questions have or_question null.`;

const CASE_RULES = `Section E, case studies (4 marks each), as on the board paper:
- title: a short heading. stem: a real-life situation in 3 to 6 sentences with all the numbers needed (for example seats in rows of a hall forming an AP, a wooden log with a hemispherical depression, a kite or tower with ropes at angles, a survey table, a park with semicircular ends).
- parts: exactly three, in order: (i) 1 mark, (ii) 1 mark, (iii) 2 marks. Each has its own model answer and marking scheme.
- When the slot says part (iii) has an OR question, give part (iii) an or_question of 2 marks on the same situation; otherwise or_question is null.`;

// ---------------------------------------------------------------------------
// JSON shapes
// ---------------------------------------------------------------------------
const POINTS = {
  type: "array",
  items: {
    type: "object",
    additionalProperties: false,
    required: ["point", "marks"],
    properties: { point: { type: "string" }, marks: { type: "number" } },
  },
} as const;
const ANSWERED = {
  type: "object",
  additionalProperties: false,
  required: ["prompt", "model_answer", "marking_points"],
  properties: { prompt: { type: "string" }, model_answer: { type: "string" }, marking_points: POINTS },
} as const;
const OR_QUESTION = { anyOf: [ANSWERED, { type: "null" }] } as const;

const MCQ_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["questions"],
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["number", "prompt", "working", "options", "correct_option", "explanation"],
        properties: {
          number: { type: "integer" },
          prompt: { type: "string" },
          working: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correct_option: { type: "integer" },
          explanation: { type: "string" },
        },
      },
    },
  },
} as const;

const WRITTEN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["questions"],
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["number", "prompt", "model_answer", "marking_points", "or_question"],
        properties: {
          number: { type: "integer" },
          prompt: { type: "string" },
          model_answer: { type: "string" },
          marking_points: POINTS,
          or_question: OR_QUESTION,
        },
      },
    },
  },
} as const;

const CASE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["cases"],
  properties: {
    cases: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["number", "title", "stem", "parts"],
        properties: {
          number: { type: "integer" },
          title: { type: "string" },
          stem: { type: "string" },
          parts: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["prompt", "model_answer", "marking_points", "or_question"],
              properties: {
                prompt: { type: "string" },
                model_answer: { type: "string" },
                marking_points: POINTS,
                or_question: OR_QUESTION,
              },
            },
          },
        },
      },
    },
  },
} as const;

const Points = z.array(z.object({ point: z.string(), marks: z.coerce.number() }));
const Answered = z.object({ prompt: z.string().trim().min(3).max(2000), model_answer: z.string().trim().min(1).max(5000), marking_points: Points });
const McqReply = z.object({
  questions: z.array(
    z.object({
      number: z.coerce.number().int(),
      prompt: z.string().trim().min(3).max(1500),
      options: z.array(z.string().trim().max(400)),
      correct_option: z.coerce.number().int(),
      explanation: z.string().trim().max(1500).nullish(),
    }),
  ),
});
const WrittenReply = z.object({
  questions: z.array(Answered.extend({ number: z.coerce.number().int(), or_question: Answered.nullish() })),
});
const CaseReply = z.object({
  cases: z.array(
    z.object({
      number: z.coerce.number().int(),
      title: z.string().trim().min(1).max(200),
      stem: z.string().trim().min(10).max(3000),
      parts: z.array(Answered.extend({ or_question: Answered.nullish() })),
    }),
  ),
});

// ---------------------------------------------------------------------------
// Turning replies into paper items and their answer key
// ---------------------------------------------------------------------------
type Built = { items: PaperItem[]; cases: PaperCase[]; key: PaperKey };

function chapterNumber(ctx: PaperContext, slot: Slot): number {
  return ctx.chapters.find((c) => c.id === slot.chapterId)?.number ?? 0;
}

function scheme(points: Array<{ point: string; marks: number }>, marks: number): MarkingPoint[] | null {
  // A scheme far off the question's marks means the AI misread the slot: ask again.
  const sum = points.reduce((n, p) => n + (Number.isFinite(p.marks) ? p.marks : 0), 0);
  if (Math.abs(sum - marks) > 1) return null;
  return fitMarkingPoints(points, marks);
}

export function parseMcqReply(json: unknown, slots: Slot[], ctx: PaperContext): Built {
  const parsed = McqReply.safeParse(json);
  const out: Built = { items: [], cases: [], key: {} };
  if (!parsed.success) return out;
  for (const slot of slots) {
    const q = parsed.data.questions.find((x) => x.number === slot.number);
    if (!q) continue;
    const ar = slot.kind === "assertion_reason";
    const options = ar ? [...ASSERTION_REASON_OPTIONS] : q.options.filter((o) => o.length > 0);
    if (options.length !== 4 || q.correct_option < 0 || q.correct_option > 3) continue;
    if (!ar && new Set(options.map((o) => o.toLowerCase())).size !== 4) continue;
    if (ar && !/assertion/i.test(q.prompt)) continue;
    const id = `q${slot.number}`;
    out.items.push({
      id,
      number: slot.number,
      part: null,
      section: "A",
      kind: ar ? "assertion_reason" : "mcq",
      marks: 1,
      chapter: chapterNumber(ctx, slot),
      prompt: q.prompt,
      options,
      or_prompt: null,
    });
    out.key[id] = { correct_option: q.correct_option, explanation: q.explanation?.trim() || null };
  }
  return out;
}

export function parseWrittenReply(json: unknown, slots: Slot[], ctx: PaperContext): Built {
  const parsed = WrittenReply.safeParse(json);
  const out: Built = { items: [], cases: [], key: {} };
  if (!parsed.success) return out;
  for (const slot of slots) {
    const q = parsed.data.questions.find((x) => x.number === slot.number);
    if (!q) continue;
    const points = scheme(q.marking_points, slot.marks);
    if (!points) continue;
    let or: { prompt: string; model_answer: string; marking_points: MarkingPoint[] } | null = null;
    if (slot.choice) {
      const orPoints = q.or_question ? scheme(q.or_question.marking_points, slot.marks) : null;
      if (!q.or_question || !orPoints) continue;
      or = { prompt: q.or_question.prompt, model_answer: q.or_question.model_answer, marking_points: orPoints };
    }
    const id = `q${slot.number}`;
    out.items.push({
      id,
      number: slot.number,
      part: null,
      section: slot.section,
      kind: "written",
      marks: slot.marks,
      chapter: chapterNumber(ctx, slot),
      prompt: q.prompt,
      options: null,
      or_prompt: or?.prompt ?? null,
    });
    out.key[id] = {
      model_answer: q.model_answer,
      marking_points: points,
      or: or ? { model_answer: or.model_answer, marking_points: or.marking_points } : null,
    };
  }
  return out;
}

const CASE_PARTS = [
  { part: "i", marks: 1 },
  { part: "ii", marks: 1 },
  { part: "iii", marks: 2 },
] as const;

export function parseCaseReply(json: unknown, slots: Slot[], ctx: PaperContext): Built {
  const parsed = CaseReply.safeParse(json);
  const out: Built = { items: [], cases: [], key: {} };
  if (!parsed.success) return out;
  for (const slot of slots) {
    const c = parsed.data.cases.find((x) => x.number === slot.number);
    if (!c || c.parts.length < 3) continue;
    const built: Built = { items: [], cases: [], key: {} };
    let ok = true;
    CASE_PARTS.forEach(({ part, marks }, i) => {
      const p = c.parts[i];
      const points = scheme(p.marking_points, marks);
      const wantOr = slot.choice && part === "iii";
      const orPoints = wantOr && p.or_question ? scheme(p.or_question.marking_points, marks) : null;
      if (!points || (wantOr && !orPoints)) {
        ok = false;
        return;
      }
      const id = `q${slot.number}${part}`;
      built.items.push({
        id,
        number: slot.number,
        part,
        section: "E",
        kind: "written",
        marks,
        chapter: chapterNumber(ctx, slot),
        prompt: p.prompt,
        options: null,
        or_prompt: wantOr ? p.or_question!.prompt : null,
      });
      built.key[id] = {
        model_answer: p.model_answer,
        marking_points: points,
        or: wantOr ? { model_answer: p.or_question!.model_answer, marking_points: orPoints! } : null,
      };
    });
    if (!ok) continue;
    out.items.push(...built.items);
    Object.assign(out.key, built.key);
    out.cases.push({ number: slot.number, title: c.title, stem: c.stem });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Writing the paper
// ---------------------------------------------------------------------------
type Group = { name: string; sections: SectionId[]; rules: string; schema: Record<string, unknown>; parse: typeof parseMcqReply };

const GROUPS: Group[] = [
  { name: "section_a", sections: ["A"], rules: SECTION_A_RULES, schema: MCQ_SCHEMA, parse: parseMcqReply },
  { name: "sections_b_c", sections: ["B", "C"], rules: WRITTEN_RULES, schema: WRITTEN_SCHEMA, parse: parseWrittenReply },
  { name: "section_d", sections: ["D"], rules: WRITTEN_RULES, schema: WRITTEN_SCHEMA, parse: parseWrittenReply },
  { name: "section_e", sections: ["E"], rules: CASE_RULES, schema: CASE_SCHEMA, parse: parseCaseReply },
];

function done(built: Built, slot: Slot): boolean {
  return built.items.some((i) => i.number === slot.number);
}

async function writeGroup(provider: AiProvider, ctx: PaperContext, group: Group, slots: Slot[]): Promise<Built> {
  const out: Built = { items: [], cases: [], key: {} };
  let missing = slots;
  // One more try for questions that came back unusable.
  for (let attempt = 0; attempt < 2 && missing.length > 0; attempt++) {
    const json = await provider.generateJson({
      system: `${paperRules(ctx)}\n\n${group.rules}`,
      prompt: `Write these questions of the paper, one for each line, with the question number given:\n${slotLines(missing, ctx)}`,
      schema: group.schema,
      schemaName: `board_paper_${group.name}`,
    });
    const built = group.parse(json, missing, ctx);
    out.items.push(...built.items);
    out.cases.push(...built.cases);
    Object.assign(out.key, built.key);
    missing = missing.filter((s) => !done(built, s));
  }
  if (missing.length > 0) {
    console.error(`board paper: ${group.name} still missing`, missing.map((s) => s.number));
    throw new AiProviderError(`${provider.label} couldn't write every question of the paper. Please try again.`);
  }
  return out;
}

/** Write the whole paper for the planned slots. Throws AiProviderError with a safe message. */
export async function writeBoardPaper(provider: AiProvider, ctx: PaperContext, slots: Slot[]): Promise<{ paper: BoardPaper; key: PaperKey }> {
  const parts = await Promise.all(
    GROUPS.map((g) => {
      const mine = slots.filter((s) => g.sections.includes(s.section));
      return mine.length > 0 ? writeGroup(provider, ctx, g, mine) : Promise.resolve<Built>({ items: [], cases: [], key: {} });
    }),
  );
  const items = parts.flatMap((p) => p.items).sort((a, b) => a.number - b.number || partOrder(a.part) - partOrder(b.part));
  const cases = parts.flatMap((p) => p.cases).sort((a, b) => a.number - b.number);
  const key = Object.assign({}, ...parts.map((p) => p.key)) as PaperKey;
  return { paper: { cases, items }, key };
}

function partOrder(part: string | null): number {
  return part === null ? 0 : ["i", "ii", "iii"].indexOf(part) + 1;
}
