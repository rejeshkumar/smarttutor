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
import { CHAPTER_DRAFT_JSON_SCHEMA, ChapterDraft, chapterDraftInstructions, type ChapterContext } from "./chapter-draft";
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
