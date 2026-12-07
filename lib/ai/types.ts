import type { ChapterContext, ChapterDraft } from "./chapter-draft";

export type DraftRequest = {
  chapter: ChapterContext;
  pdf: { fileName: string; bytes: Uint8Array };
};

/**
 * One AI provider. Add another (for example Gemini) by implementing this and listing it in
 * PROVIDERS (lib/ai/provider.ts); pick it with the AI_PROVIDER environment variable.
 */
export interface AiProvider {
  /** Name shown to admins, e.g. "Claude". */
  label: string;
  /** True when the server has what it needs (API key) to call this provider. */
  configured(): boolean;
  draftChapter(request: DraftRequest): Promise<ChapterDraft>;
}

/** Thrown with a message that is safe to show to an admin. */
export class AiProviderError extends Error {}
