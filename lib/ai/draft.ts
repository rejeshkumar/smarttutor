import "server-only";
import { z } from "zod";
import { LESSON_VISUAL_JSON_SCHEMA, VISUAL_GUIDANCE, parseVisual, type LessonVisual } from "@/lib/lesson/visual";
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
