import "server-only";
import { z } from "zod";
import { MATHS_NOTATION_RULE } from "@/lib/exam/subject-style";
import { parseProblem, PRACTICE_LEVELS, type Problem, type ProblemKind } from "@/lib/lesson/practice";
import type { ChapterContext } from "./chapter-draft";
import { AiProviderError, type AiProvider } from "./types";

/**
 * Practical Maths pages written by AI for a few sections at a time: worked examples solved step
 * by step with the reason for each step, a "your turn" problem, a common mistake and a practice
 * set. Everything is saved as a draft for an admin to check against the book.
 */

export type SectionForPractice = {
  id: string;
  code: string;
  title: string;
  pages: Array<{ title: string; teachingText: string }>;
};

export type DraftPracticePage = {
  sectionId: string;
  kind: ProblemKind;
  title: string;
  intro: string;
  problem: Problem;
};

/** The pages each section gets, in the order learners meet them after the teaching pages. */
export const PRACTICE_PAGE_ORDER: ProblemKind[] = ["worked_example", "worked_example", "your_turn", "mistake", "practice"];

const nullableString = { anyOf: [{ type: "string" }, { type: "null" }] } as const;
const STEPS = {
  type: "array",
  items: {
    type: "object",
    additionalProperties: false,
    required: ["label", "work", "why"],
    properties: {
      label: { type: "string", description: "What this step does, e.g. Multiply a × c" },
      work: { type: "string", description: "The working a student writes; several lines allowed" },
      why: { type: "string", description: "Why this step, in one or two simple sentences" },
    },
  },
} as const;

export const PRACTICE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["sections"],
  properties: {
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["section_number", "pages"],
        properties: {
          section_number: { type: "integer", description: "The section's number from the list" },
          pages: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: [
                "kind",
                "title",
                "intro",
                "label",
                "problem",
                "steps",
                "answer",
                "tip",
                "ask",
                "options",
                "hints",
                "wrong",
                "because",
                "right",
                "rule",
                "items",
              ],
              properties: {
                kind: { type: "string", enum: ["worked_example", "your_turn", "mistake", "practice"] },
                title: { type: "string" },
                intro: { type: "string" },
                label: nullableString,
                problem: { type: "string" },
                steps: STEPS,
                answer: nullableString,
                tip: nullableString,
                ask: nullableString,
                options: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    required: ["text", "correct", "feedback"],
                    properties: { text: { type: "string" }, correct: { type: "boolean" }, feedback: nullableString },
                  },
                },
                hints: { type: "array", items: { type: "string" } },
                wrong: nullableString,
                because: nullableString,
                right: nullableString,
                rule: nullableString,
                items: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    required: ["level", "question", "working", "answer"],
                    properties: {
                      level: { type: "string", enum: [...PRACTICE_LEVELS] },
                      question: { type: "string" },
                      working: { type: "string" },
                      answer: { type: "string" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
} as const;

const Reply = z.object({
  sections: z.array(
    z.object({
      section_number: z.number().int(),
      pages: z.array(
        z
          .object({
            kind: z.enum(["worked_example", "your_turn", "mistake", "practice"]),
            title: z.string(),
            intro: z.string().nullish(),
          })
          .passthrough(),
      ),
    }),
  ),
});

export function practiceInstructions(chapter: ChapterContext, sections: SectionForPractice[]): string {
  const list = sections
    .map(
      (s, i) =>
        `Section ${i + 1}: ${s.code} ${s.title}\n${s.pages
          .map((p) => `- ${p.title}: ${p.teachingText.replace(/\s+/g, " ").slice(0, 600)}`)
          .join("\n")}`,
    )
    .join("\n\n");
  return `You are an experienced ${chapter.board} Maths teacher. Students say the Class ${chapter.grade} lessons on SmartTutor are too theoretical: they want to see problems solved and explained, then solve some themselves.

The attached PDF is Chapter ${chapter.chapterNumber}, "${chapter.chapterTitle}", from "${chapter.textbook}". Use its worked examples and exercises to choose the right kind and level of problem for each section, and stay within the ${chapter.board} Class ${chapter.grade} syllabus for this chapter. Below are the sections, each with its existing teaching pages.

For each section, write these pages in this order:
1. kind "worked_example": a typical problem of the section, like the book's examples, solved in 3 to 7 steps.
2. kind "worked_example": a harder or real-life word problem, the kind a board exam sets for 3 or 4 marks (shops, travel, fields, sports, money). Set label to its style, for example "Board-style, 3 marks".
3. kind "your_turn": a problem like example 1 with new numbers. In ask, put the one key step a student must get right (for example "Which two numbers split −10x?"), with 4 options: exactly one correct, the others the answers students get from common mistakes, each with feedback saying what went wrong. Give 2 hints that lead to the key step without giving it away, then the full working in steps and the answer.
4. kind "mistake": one real mistake students make with this section's method. problem: the question; wrong: the wrong working; because: why it is wrong; right: the right working; rule: one sentence to remember.
5. kind "practice": 3 items, levels easy, medium and board, each with its full working and answer. Leave problem as "".

Every page
- title: short and specific, for example "Worked example: a garden's length and breadth". intro: one or two friendly sentences that set it up.
- steps: label says what the step does, work is the working a student writes (put each line of working on its own line), why explains the reason in simple words. The why is the point of these pages: never leave it vague ("simplify") when you can say why.
- Use fields only for their kind: leave the others null or empty lists.
- Use your own numbers that work out cleanly; don't copy the book's examples word for word. Work every answer out and check it (put roots back into the equation, check units and that lengths are positive). A wrong answer is worse than none.
- ${MATHS_NOTATION_RULE}
- Write for a phone: no tables or drawings; describe a figure in words ("In triangle ABC, AB = AC and ...").
- A section with nothing to solve (for example a history introduction) gets no pages: return it with an empty pages list.

Sections:

${list}`;
}

/** Writes practical pages for some sections; drops any page that can't be shown. */
export async function draftMathsPractice(
  provider: AiProvider,
  chapter: ChapterContext,
  pdf: { fileName: string; bytes: Uint8Array },
  sections: SectionForPractice[],
): Promise<DraftPracticePage[]> {
  const json = await provider.generateJson({
    system: practiceInstructions(chapter, sections),
    prompt: "Write the worked examples, your-turn problems, mistakes and practice sets.",
    pdf,
    schema: PRACTICE_JSON_SCHEMA,
    schemaName: "maths_practice",
  });
  return readPracticeReply(json, sections, provider.label);
}

/** Validates the reply. Exported for tests. */
export function readPracticeReply(json: unknown, sections: SectionForPractice[], label = "The AI"): DraftPracticePage[] {
  const parsed = Reply.safeParse(json);
  if (!parsed.success) {
    console.error(`${label} maths practice failed validation`, parsed.error.issues.slice(0, 5));
    throw new AiProviderError(`${label}'s worked examples were incomplete. Please try again.`);
  }
  const out: DraftPracticePage[] = [];
  for (const group of parsed.data.sections) {
    const section = sections[group.section_number - 1];
    if (!section) continue;
    for (const page of group.pages.slice(0, 8)) {
      const problem = parseProblem(page.kind, page);
      const title = page.title.trim().slice(0, 160);
      if (!problem || !title) continue;
      out.push({
        sectionId: section.id,
        kind: page.kind,
        title,
        intro: (page.intro ?? "").trim().slice(0, 1000) || title,
        problem,
      });
    }
  }
  return out;
}
