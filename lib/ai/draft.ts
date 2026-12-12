import "server-only";
import { z } from "zod";
import {
  ANIMATIONS,
  ANIMATION_KEYS,
  LESSON_VISUAL_JSON_SCHEMA,
  VISUAL_GUIDANCE,
  parseVisual,
  type AnimationKey,
  type LessonVisual,
} from "@/lib/lesson/visual";
import { highlightKeyTerms, parseKeyTerms, type KeyTerm } from "@/lib/lesson/key-terms";
import {
  CHAPTER_DRAFT_JSON_SCHEMA,
  ChapterDraft,
  DraftQuestion,
  chapterDraftInstructions,
  type ChapterContext,
} from "./chapter-draft";
import { MATHS_CHECK_RULE, MATHS_MCQ_RULES, isMathsSubject } from "@/lib/exam/subject-style";
import { AiProviderError, type AiProvider } from "./types";

type Pdf = { fileName: string; bytes: Uint8Array };

/** Draft a whole chapter (sections, pages with visuals, quiz) from its textbook PDF. */
export async function draftChapter(provider: AiProvider, chapter: ChapterContext, pdf: Pdf): Promise<ChapterDraft> {
  const json = await provider.generateJson({
    system: chapterDraftInstructions(chapter),
    prompt: "Draft this chapter.",
    pdf,
    schema: CHAPTER_DRAFT_JSON_SCHEMA,
    schemaName: "chapter_draft",
  });
  const parsed = ChapterDraft.safeParse(json);
  if (!parsed.success) {
    console.error(`${provider.label} draft failed validation`, parsed.error.issues.slice(0, 5));
    throw new AiProviderError(`${provider.label}'s draft was incomplete. Please try again.`);
  }
  return parsed.data;
}

export type PageForVisual = { id: string; title: string; teachingText: string };

const VISUALS_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["pages"],
  properties: {
    pages: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["page_number", "visual"],
        properties: {
          page_number: { type: "integer", description: "The page's number from the list" },
          visual: LESSON_VISUAL_JSON_SCHEMA,
        },
      },
    },
  },
} as const;

const VisualsReply = z.object({
  pages: z.array(z.object({ page_number: z.number().int(), visual: z.unknown() })),
});

export function visualsInstructions(chapter: ChapterContext, pages: PageForVisual[]): string {
  const list = pages
    .map((p, i) => `Page ${i + 1}: ${p.title}\n${p.teachingText.slice(0, 1200)}`)
    .join("\n\n");
  return `You are an experienced ${chapter.board} teacher making Class ${chapter.grade} ${chapter.subject} lessons more visual on SmartTutor, an online tutor.

The attached PDF is Chapter ${chapter.chapterNumber}, "${chapter.chapterTitle}", from "${chapter.textbook}". Below are the chapter's existing lesson pages. For each page, return its page_number and a visual. Use the PDF's figures and facts to decide what to draw, but describe them in your own words.

${VISUAL_GUIDANCE}

Lesson pages:

${list}`;
}

/** Draft an icon, diagram and (where one fits) animation for existing lesson pages. */
export async function draftVisuals(
  provider: AiProvider,
  chapter: ChapterContext,
  pdf: Pdf,
  pages: PageForVisual[],
): Promise<Map<string, LessonVisual>> {
  const json = await provider.generateJson({
    system: visualsInstructions(chapter, pages),
    prompt: "Draw a visual for each lesson page.",
    pdf,
    schema: VISUALS_JSON_SCHEMA,
    schemaName: "lesson_visuals",
  });
  const parsed = VisualsReply.safeParse(json);
  if (!parsed.success) {
    console.error(`${provider.label} visuals failed validation`, parsed.error.issues.slice(0, 5));
    throw new AiProviderError(`${provider.label}'s diagrams were incomplete. Please try again.`);
  }
  const out = new Map<string, LessonVisual>();
  for (const { page_number, visual } of parsed.data.pages) {
    const page = pages[page_number - 1];
    const v = page ? parseVisual(visual) : null;
    if (page && v) out.set(page.id, v);
  }
  return out;
}

const ANIMATION_PICKS_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["pages"],
  properties: {
    pages: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["page_number", "animation"],
        properties: {
          page_number: { type: "integer" },
          animation: { anyOf: [{ type: "string", enum: [...ANIMATION_KEYS] }, { type: "null" }] },
        },
      },
    },
  },
} as const;

const AnimationPicks = z.object({
  pages: z.array(z.object({ page_number: z.number().int(), animation: z.string().nullable() })),
});

export function animationPickInstructions(chapter: ChapterContext, pages: PageForVisual[]): string {
  const list = pages.map((p, i) => `Page ${i + 1}: ${p.title}\n${p.teachingText.slice(0, 500)}`).join("\n\n");
  return `You are choosing animations for Class ${chapter.grade} ${chapter.subject} lesson pages on SmartTutor (Chapter ${chapter.chapterNumber}, "${chapter.chapterTitle}").

The app has these built-in animations:
${ANIMATION_KEYS.map((k) => `- "${k}": ${ANIMATIONS[k]}`).join("\n")}

For each page below, return its page_number and the one animation that shows the page's main idea, or null if none of them does. Don't stretch: an animation must match what the page teaches.

Lesson pages:

${list}`;
}

/** Pick a built-in animation (or none) for each page, from its title and text only (no PDF, so it's quick). */
export async function pickAnimations(
  provider: AiProvider,
  chapter: ChapterContext,
  pages: PageForVisual[],
): Promise<Map<string, AnimationKey>> {
  const json = await provider.generateJson({
    system: animationPickInstructions(chapter, pages),
    prompt: "Choose an animation for each lesson page.",
    schema: ANIMATION_PICKS_JSON_SCHEMA,
    schemaName: "animation_picks",
  });
  const parsed = AnimationPicks.safeParse(json);
  if (!parsed.success) throw new AiProviderError(`${provider.label}'s answer was incomplete. Please try again.`);
  const out = new Map<string, AnimationKey>();
  for (const { page_number, animation } of parsed.data.pages) {
    const page = pages[page_number - 1];
    if (page && animation && animation in ANIMATIONS) out.set(page.id, animation as AnimationKey);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Key words: 3 to 5 per page, from the page text only (no PDF).
// ---------------------------------------------------------------------------
const KEY_TERMS_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["pages"],
  properties: {
    pages: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["page_number", "key_terms"],
        properties: {
          page_number: { type: "integer" },
          key_terms: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["term", "meaning"],
              properties: {
                term: { type: "string", description: "Copied exactly as it is written in the page text" },
                meaning: { type: "string", description: "One short sentence, under 15 words" },
              },
            },
          },
        },
      },
    },
  },
} as const;

const KeyTermsReply = z.object({
  pages: z.array(z.object({ page_number: z.number().int(), key_terms: z.array(z.unknown()) })),
});

export function keyTermsInstructions(chapter: ChapterContext, pages: PageForVisual[]): string {
  const list = pages.map((p, i) => `Page ${i + 1}: ${p.title}\n${p.teachingText.slice(0, 2000)}`).join("\n\n");
  return `You are an experienced ${chapter.board} teacher helping Class ${chapter.grade} students revise ${chapter.subject} on SmartTutor (Chapter ${chapter.chapterNumber}, "${chapter.chapterTitle}").

For each lesson page below, pick the 3 to 5 key words a student should memorise: scientific or mathematical terms, named processes, units and laws. Skip everyday words. Each term must appear word for word in that page's text (same spelling, singular or plural as written), so it can be highlighted. Give each a meaning in one short, simple sentence a 14-year-old understands, under 15 words, without repeating the term. A page with no real key words gets an empty list.

Lesson pages:

${list}`;
}

/** Pick key words with meanings for each page. Pages the AI skips are left out of the map. */
export async function findKeyTerms(
  provider: AiProvider,
  chapter: ChapterContext,
  pages: PageForVisual[],
): Promise<Map<string, KeyTerm[]>> {
  const json = await provider.generateJson({
    system: keyTermsInstructions(chapter, pages),
    prompt: "Pick the key words for each lesson page.",
    schema: KEY_TERMS_JSON_SCHEMA,
    schemaName: "key_terms",
  });
  const parsed = KeyTermsReply.safeParse(json);
  if (!parsed.success) throw new AiProviderError(`${provider.label}'s answer was incomplete. Please try again.`);
  const out = new Map<string, KeyTerm[]>();
  for (const { page_number, key_terms } of parsed.data.pages) {
    const page = pages[page_number - 1];
    if (!page) continue;
    // Keep only words that really are on the page, so every one can be highlighted.
    const terms = parseKeyTerms(key_terms)
      .filter((t) => highlightKeyTerms([page.title, page.teachingText], [t]).some((parts) => parts.some((x) => typeof x !== "string")))
      .slice(0, 5);
    out.set(page.id, terms);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Quick-check questions: top up each section's pool, from its lesson pages (no PDF).
// ---------------------------------------------------------------------------
export type SectionForQuiz = {
  id: string;
  code: string;
  title: string;
  pages: Array<{ title: string; teachingText: string }>;
  existingPrompts: string[];
  needed: number;
};

const QUESTION_ITEM_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["prompt", "options", "correct_option", "explanation", "difficulty"],
  properties: {
    prompt: { type: "string" },
    options: { type: "array", items: { type: "string" } },
    correct_option: { type: "integer", description: "0-based index into options" },
    explanation: { anyOf: [{ type: "string" }, { type: "null" }] },
    difficulty: { anyOf: [{ type: "string", enum: ["easy", "medium", "hard"] }, { type: "null" }] },
  },
} as const;

// Questions are grouped under each section's number in the list (like page_number for visuals),
// because models rewrite free-text section codes ("Section 1.2", "1.2.") too often to match them.
const SECTION_QUESTIONS_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["sections"],
  properties: {
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["section_number", "questions"],
        properties: {
          section_number: { type: "integer", description: "The section's number from the list (1, 2, 3, ...)" },
          questions: { type: "array", items: QUESTION_ITEM_SCHEMA },
        },
      },
    },
  },
} as const;

const SectionQuestionsReply = z.object({
  sections: z.array(z.object({ section_number: z.number().int(), questions: z.array(z.unknown()) })),
});

export function sectionQuestionsInstructions(chapter: ChapterContext, sections: SectionForQuiz[]): string {
  const list = sections
    .map((s, i) => {
      const pages = s.pages.map((p) => `### ${p.title}\n${p.teachingText.slice(0, 1500)}`).join("\n\n");
      const existing = s.existingPrompts.length
        ? `\nQuestions it already has (don't repeat these):\n${s.existingPrompts.map((p) => `- ${p}`).join("\n")}`
        : "";
      return `## Section ${i + 1} (${s.code} ${s.title}): write ${s.needed} new question${s.needed === 1 ? "" : "s"}\n${pages}${existing}`;
    })
    .join("\n\n");
  return `You are an experienced ${chapter.board} teacher writing a quick check for Class ${chapter.grade} ${chapter.subject} on SmartTutor (Chapter ${chapter.chapterNumber}, "${chapter.chapterTitle}"). Students take it at the end of each section before moving on.

For each section below, return its section_number from the list and exactly the number of new multiple-choice questions asked for. Rules:
- Test only what that section's lesson pages teach, so a student who read them can answer.
- Mix recall with understanding and simple application; mostly easy and medium.
- Exactly 4 short options, one clearly correct, with believable wrong options. No "all of the above".
- correct_option is the 0-based position of the right option (0 to 3). Put it in different positions across questions.
- explanation: one or two sentences on why the answer is right.
- Use your own words; don't copy the textbook's exercises.${isMathsSubject(chapter.subject) ? `\n${MATHS_MCQ_RULES}` : ""}
- Ask about the science or maths taught, never about the book itself (its title, layout, icons, page design or features), and avoid trivia, names and dates that don't matter for understanding.

${list}`;
}

/** Fill in what models sometimes leave out or write differently, before strict validation. */
function normaliseQuestion(raw: unknown, sectionCode: string) {
  const q = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const difficulty = typeof q.difficulty === "string" ? q.difficulty.toLowerCase() : null;
  return {
    prompt: q.prompt,
    options: q.options,
    correct_option: typeof q.correct_option === "string" ? Number(q.correct_option) : q.correct_option,
    explanation: typeof q.explanation === "string" ? q.explanation : null,
    difficulty: difficulty === "easy" || difficulty === "medium" || difficulty === "hard" ? difficulty : null,
    section_code: sectionCode,
  };
}

/** Draft new quiz questions per section. Returns only questions for sections that asked for them. */
export async function draftSectionQuestions(
  provider: AiProvider,
  chapter: ChapterContext,
  sections: SectionForQuiz[],
): Promise<Array<DraftQuestion & { section_id: string }>> {
  const json = await provider.generateJson({
    system: sectionQuestionsInstructions(chapter, sections),
    prompt: "Write the quick-check questions.",
    schema: SECTION_QUESTIONS_JSON_SCHEMA,
    schemaName: "section_questions",
  });
  const parsed = SectionQuestionsReply.safeParse(json);
  if (!parsed.success) {
    console.error(`${provider.label} section questions failed validation`, parsed.error.issues.slice(0, 5));
    throw new AiProviderError(`${provider.label}'s questions were incomplete. Please try again.`);
  }
  const out: Array<DraftQuestion & { section_id: string }> = [];
  const added = new Map<string, number>();
  let rejected: unknown = null;
  for (const group of parsed.data.sections) {
    const section = sections[group.section_number - 1];
    if (!section) continue;
    for (const raw of group.questions) {
      const q = DraftQuestion.safeParse(normaliseQuestion(raw, section.code));
      if (!q.success) {
        rejected ??= q.error.issues.slice(0, 3);
        continue;
      }
      const n = added.get(section.id) ?? 0;
      if (n >= section.needed) continue;
      added.set(section.id, n + 1);
      out.push({ ...q.data, section_code: section.code, section_id: section.id });
    }
  }
  if (out.length === 0) {
    console.error(`${provider.label} wrote no usable section questions`, JSON.stringify(json).slice(0, 1500), rejected);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Question check: a second AI pass that rejects weak draft questions before a person reviews them.
// ---------------------------------------------------------------------------
export type QuestionForCheck = {
  id: string;
  prompt: string;
  options: string[];
  correctOption: number;
  explanation: string | null;
  sectionTitle: string | null;
};

const QUESTION_CHECK_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["questions"],
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question_number", "keep", "problem"],
        properties: {
          question_number: { type: "integer" },
          keep: { type: "boolean" },
          problem: { anyOf: [{ type: "string" }, { type: "null" }], description: "Why it should go, in a few words; null when kept" },
        },
      },
    },
  },
} as const;

const QuestionCheckReply = z.object({
  questions: z.array(z.object({ question_number: z.number().int(), keep: z.boolean(), problem: z.string().nullable() })),
});

export function questionCheckInstructions(
  chapter: ChapterContext,
  questions: QuestionForCheck[],
  lessonText: string,
): string {
  const list = questions
    .map((q, i) => {
      const opts = q.options.map((o, j) => `   ${"ABCDEF"[j]}. ${o}${j === q.correctOption ? "  <- marked correct" : ""}`).join("\n");
      return `Question ${i + 1}${q.sectionTitle ? ` (section: ${q.sectionTitle})` : ""}: ${q.prompt}\n${opts}${q.explanation ? `\n   Explanation: ${q.explanation}` : ""}`;
    })
    .join("\n\n");
  return `You are a strict ${chapter.board} Class ${chapter.grade} ${chapter.subject} teacher checking AI-written quiz questions for SmartTutor before students see them (Chapter ${chapter.chapterNumber}, "${chapter.chapterTitle}").

For each question return its question_number, keep (true or false) and, when you reject it, the problem in a few words. Reject a question when any of these is true:
- It asks about the textbook itself rather than the subject: its title, cover, layout, icons, symbols, page design, features, characters or front matter.
- It is trivia that doesn't test understanding (names, dates or numbers that don't matter for the topic).
- The option marked correct is wrong, or more than one option could be right, or the wording is unclear.
- It tests something the lesson text below doesn't teach.${isMathsSubject(chapter.subject) ? `\n${MATHS_CHECK_RULE}` : ""}
Keep every other question, including easy ones. When in doubt about a fair, clear question, keep it.

Lesson text for this chapter:
${lessonText.slice(0, 30000)}

Questions:

${list}`;
}

/** Returns the questions to reject, with the reason, keyed by question id. */
export async function checkQuestions(
  provider: AiProvider,
  chapter: ChapterContext,
  questions: QuestionForCheck[],
  lessonText: string,
): Promise<Map<string, string>> {
  const json = await provider.generateJson({
    system: questionCheckInstructions(chapter, questions, lessonText),
    prompt: "Check each question.",
    schema: QUESTION_CHECK_JSON_SCHEMA,
    schemaName: "question_check",
  });
  const parsed = QuestionCheckReply.safeParse(json);
  if (!parsed.success) throw new AiProviderError(`${provider.label}'s check was incomplete. Please try again.`);
  const rejected = new Map<string, string>();
  for (const v of parsed.data.questions) {
    const q = questions[v.question_number - 1];
    if (q && !v.keep) rejected.set(q.id, v.problem?.trim() || "Flagged by the AI check");
  }
  return rejected;
}
