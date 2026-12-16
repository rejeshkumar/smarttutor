import { z } from "zod";
import { MATHS_MCQ_RULES, MATHS_NOTATION_RULE, isMathsSubject } from "@/lib/exam/subject-style";
import { LESSON_VISUAL_JSON_SCHEMA, VISUAL_GUIDANCE, parseVisual } from "@/lib/lesson/visual";

/**
 * What an AI provider returns when it drafts a chapter from its textbook PDF. Providers must
 * return exactly this shape; it is validated again here before anything is saved.
 * Optional fields are null rather than missing, which keeps strict JSON-schema modes happy.
 */
const text = (max: number) => z.string().trim().min(1).max(max);
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((v) => (v ? v : null));
const bookPage = z.number().int().min(1).max(2000).nullable();

export const DraftPage = z.object({
  title: text(160),
  teaching_text: text(8000),
  practical_example: optional(4000),
  activity: optional(4000),
  key_point: optional(1000),
  formula: optional(400),
  printed_page_ref: optional(40),
  // A bad diagram is dropped rather than failing the whole chapter.
  visual: z.unknown().optional().transform(parseVisual),
});

export const DraftSection = z.object({
  code: text(12),
  title: text(120),
  page_start: bookPage,
  page_end: bookPage,
  pages: z.array(DraftPage).min(1).max(8),
});

export const DraftQuestion = z
  .object({
    section_code: optional(12),
    prompt: text(1000),
    options: z.array(text(300)).min(2).max(6),
    correct_option: z.number().int().min(0),
    explanation: optional(2000),
    difficulty: z.enum(["easy", "medium", "hard"]).nullable(),
  })
  .refine((q) => q.correct_option < q.options.length, {
    message: "correct_option must point at one of the options",
    path: ["correct_option"],
  });

export type DraftQuestion = z.infer<typeof DraftQuestion>;

export const ChapterDraft = z.object({
  sections: z.array(DraftSection).min(1).max(15),
  questions: z.array(DraftQuestion).max(40),
});
export type ChapterDraft = z.infer<typeof ChapterDraft>;

/**
 * The same shape as a JSON Schema, for providers that support structured output. Kept to the
 * subset both OpenAI strict mode and Claude structured outputs accept (anyOf for nullable).
 */
const nullableString = { anyOf: [{ type: "string" }, { type: "null" }] } as const;
const nullableInt = { anyOf: [{ type: "integer" }, { type: "null" }] } as const;
export const CHAPTER_DRAFT_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["sections", "questions"],
  properties: {
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["code", "title", "page_start", "page_end", "pages"],
        properties: {
          code: { type: "string", description: "Section number as printed, e.g. 7.1" },
          title: { type: "string" },
          page_start: { ...nullableInt, description: "First printed book page of the section" },
          page_end: { ...nullableInt, description: "Last printed book page of the section" },
          pages: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: [
                "title",
                "teaching_text",
                "practical_example",
                "activity",
                "key_point",
                "formula",
                "printed_page_ref",
                "visual",
              ],
              properties: {
                title: { type: "string" },
                teaching_text: { type: "string" },
                practical_example: nullableString,
                activity: nullableString,
                key_point: nullableString,
                formula: nullableString,
                printed_page_ref: { ...nullableString, description: "Printed page(s), e.g. 117 or 117-118" },
                visual: LESSON_VISUAL_JSON_SCHEMA,
              },
            },
          },
        },
      },
    },
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["section_code", "prompt", "options", "correct_option", "explanation", "difficulty"],
        properties: {
          section_code: nullableString,
          prompt: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correct_option: { type: "integer", description: "0-based index into options" },
          explanation: nullableString,
          difficulty: { anyOf: [{ type: "string", enum: ["easy", "medium", "hard"] }, { type: "null" }] },
        },
      },
    },
  },
} as const;

export type ChapterContext = {
  board: string;
  grade: string;
  subject: string;
  textbook: string;
  chapterNumber: number;
  chapterTitle: string;
};

/** Instructions shared by every provider, so swapping providers keeps the same teaching style. */
export function chapterDraftInstructions(c: ChapterContext): string {
  return `You are an experienced ${c.board} teacher preparing lessons for a Class ${c.grade} ${c.subject} learner (around ${
    Number(c.grade) + 5
  } years old) on SmartTutor, an online tutor.

The attached PDF is Chapter ${c.chapterNumber}, "${c.chapterTitle}", from the textbook "${c.textbook}".

Draft the chapter as sections, lesson pages and quiz questions. A teacher will review and edit everything before learners see it.

Sections
- Follow the chapter's own numbered sections (for example ${c.chapterNumber}.1, ${c.chapterNumber}.2) and their titles, in book order. Use the printed page numbers shown on the pages, not the PDF page index; use null when unsure.
- Leave out end-of-chapter exercises, summaries and keyword lists as sections; use them to inform the quiz instead.

Lesson pages
- 2 to 4 short pages per section, each teaching one idea a learner can read in about two minutes.
- teaching_text: 80 to 200 words, explained in your own words in simple, friendly English. Do not copy sentences from the book. Short paragraphs; plain text, no Markdown.
- practical_example: one everyday Indian context example where it helps, else null.
- activity: a quick thing to try or think about at home, if the book suggests one or it helps, else null.
- key_point: one sentence the learner should remember.
- formula: the formula with symbols explained (for example "W = F × s, where W is work, F is force, s is displacement"), else null.
- printed_page_ref: the printed page the idea comes from, else null.
- Stay faithful to the textbook's facts, units and definitions. Never invent facts that are not in the chapter.${isMathsSubject(c.subject) ? `\n- ${MATHS_NOTATION_RULE}` : ""}

${VISUAL_GUIDANCE}

Quiz questions
- 10 to 15 multiple-choice questions covering the whole chapter, each with exactly 4 options and one correct answer.
- correct_option is the 0-based index of the right option. Vary its position.
- explanation: one or two sentences on why the answer is right.
- section_code: the section the question tests, using the same code as above.
- Mix difficulty: mostly easy and medium, a few hard.
- Ask about the science or maths taught, never about the book itself (its title, cover, layout, icons, page design, features or front matter), and avoid trivia. Each question needs one clearly right answer.${isMathsSubject(c.subject) ? `\n${MATHS_MCQ_RULES}` : ""}`;
}
