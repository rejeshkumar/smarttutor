import "server-only";
import { MATHS_NOTATION_RULE, isMathsSubject } from "@/lib/exam/subject-style";
import { parseSummary, SUMMARY_COLORS, SUMMARY_JSON_SCHEMA, type SummarySheet } from "@/lib/lesson/summary";
import { ANIMATIONS, type AnimationKey } from "@/lib/lesson/visual";
import type { ChapterContext } from "./chapter-draft";
import { AiProviderError, type AiProvider } from "./types";

/**
 * A chapter's one-page summary sheet written by AI from the chapter's own lesson pages (text
 * only, no PDF), so the sheet says what learners were taught. Saved as a draft for an admin to
 * check and publish.
 */

export type SectionForSummary = {
  code: string;
  title: string;
  pages: Array<{ title: string; text: string; keyPoint: string | null; formula: string | null }>;
};

/** Longest text sent per page, so a long chapter stays one request. */
const PAGE_TEXT_LIMIT = 700;

export function summaryInstructions(
  chapter: ChapterContext,
  sections: SectionForSummary[],
  animations: AnimationKey[],
): string {
  const list = sections
    .map(
      (s) =>
        `Section ${s.code}: ${s.title}\n${s.pages
          .map(
            (p) =>
              `- ${p.title}: ${p.text.replace(/\s+/g, " ").slice(0, PAGE_TEXT_LIMIT)}${p.keyPoint ? ` Key point: ${p.keyPoint}` : ""}${
                p.formula ? ` Formula: ${p.formula}` : ""
              }`,
          )
          .join("\n")}`,
    )
    .join("\n\n");
  const animationList = animations.length
    ? animations.map((k) => `- ${k}: ${ANIMATIONS[k]}`).join("\n")
    : "(none in this chapter: leave animation null)";
  const maths = isMathsSubject(chapter.subject) ? `\n- ${MATHS_NOTATION_RULE}` : "";
  return `You are an experienced ${chapter.board} teacher. Make a one-page visual summary sheet of Chapter ${chapter.chapterNumber}, "${chapter.chapterTitle}" (Class ${chapter.grade} ${chapter.subject}, "${chapter.textbook}"), for a student revising it in five minutes before a test. Use only what the lessons below teach, and stay within the ${chapter.board} Class ${chapter.grade} syllabus.

The sheet has
- intro: one short sentence that says what the whole chapter is about.
- panels: 5 to 8 numbered panels in the order of the chapter, usually one per main idea or section. Each panel has
  - title: a short heading ("Reflex arc", "Newton's second law").
  - color: one of ${SUMMARY_COLORS.join(", ")}. Give neighbouring panels different colours and keep one colour per theme (for example all plant panels green).
  - section_code: the section it sums up, exactly as written below (for example "6.2"), or null if it covers several.
  - points: 2 to 4 short points, each one line a student can learn (under 16 words). In every point, put the one or two words to remember in **double stars**. Definitions in simple words; no filler.
  - At most one picture per panel. Give at least two panels a diagram or table, where the chapter has a process, parts, a comparison or a list:
    - diagram: one of the app's simple diagrams: "steps" (a process in order, 3 to 6 items: reflex arc, digestion), "cycle" (a process that loops), "compare" (two things side by side; columns name the two things, each item is one row: label is the first thing's side, detail the second's), "labels" (the parts of one thing and what each does), "facts" (separate ideas with an emoji). Short labels; detail under 15 words.
    - table: 2 to 4 columns and up to 6 rows when the book has a table-like list (glands, hormones and what they do; units).
    - formula: the panel's one key formula, written as the textbook prints it ("F = ma", "p = mv", "a = F / (m₁ + m₂)").
    - Otherwise null.
  - animation: only from this list of animations used in the chapter, when the panel is exactly about it; else null.
${animationList}
- formulas: every formula of the chapter with what it is used for, as a formula card (empty list when the chapter has none).
- traps: 2 or 3 one-line notes: kind "trap" for a mistake students often make in exams, kind "asked" for a question board exams often ask.

Rules
- Be accurate: check every fact, unit and formula against the lessons. A wrong fact is worse than a missing one.
- Write formulas and symbols the way a textbook prints them, never as code: × or nothing for multiplying (F = ma, not F = m * a), subscripts as m₁ and F₁ (not m1, F_net or F_AB), and words for anything else ("net force").
- Simple words for a ${Number(chapter.grade) + 5}-year-old; no paragraphs; no HTML or markdown other than **bold**.${maths}

Lessons:

${list}`;
}

export async function draftChapterSummary(
  provider: AiProvider,
  chapter: ChapterContext,
  sections: SectionForSummary[],
  animations: AnimationKey[],
): Promise<SummarySheet> {
  const json = await provider.generateJson({
    system: summaryInstructions(chapter, sections, animations),
    prompt: "Make the chapter's summary sheet.",
    schema: SUMMARY_JSON_SCHEMA,
    schemaName: "chapter_summary",
  });
  return readSummaryReply(json, sections, animations, provider.label);
}

/** Validates the reply; drops section codes and animations that aren't in the chapter. Exported for tests. */
export function readSummaryReply(
  json: unknown,
  sections: SectionForSummary[],
  animations: AnimationKey[],
  label = "The AI",
): SummarySheet {
  const sheet = parseSummary(json);
  if (!sheet || sheet.panels.length < 2) {
    console.error(`${label} chapter summary failed validation`);
    throw new AiProviderError(`${label}'s summary sheet was incomplete. Please try again.`);
  }
  const codes = new Set(sections.map((s) => s.code));
  const allowed = new Set(animations);
  return {
    ...sheet,
    panels: sheet.panels.map((p) => ({
      ...p,
      sectionCode: p.sectionCode && codes.has(p.sectionCode) ? p.sectionCode : null,
      animation: p.animation && allowed.has(p.animation) ? p.animation : null,
    })),
  };
}
