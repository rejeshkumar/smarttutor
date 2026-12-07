"use client";
import { addChapterVisuals } from "@/app/admin/actions";

export type IllustrateResult = { error?: string; saved: number; remaining: number };

/**
 * Add AI pictures to a chapter a few pages at a time (each call draws one small batch), until every
 * page has one, a call fails, or a call adds nothing (so a page the AI keeps skipping can't loop forever).
 */
export async function illustrateChapter(
  chapterId: string,
  onProgress?: (saved: number, remaining: number) => void,
): Promise<IllustrateResult> {
  let saved = 0;
  for (;;) {
    const form = new FormData();
    form.set("chapterId", chapterId);
    const result = await addChapterVisuals({}, form);
    if (result.error) return { error: result.error, saved, remaining: result.remaining ?? -1 };
    saved += result.saved ?? 0;
    const remaining = result.remaining ?? 0;
    onProgress?.(saved, remaining);
    if (remaining === 0 || !result.saved) return { saved, remaining };
  }
}

export function illustrateSummary({ error, saved, remaining }: IllustrateResult): string {
  if (error) return saved > 0 ? `Added diagrams to ${saved} pages, then: ${error}` : error;
  if (remaining > 0) return `Added diagrams to ${saved} pages; ${remaining === 1 ? "1 page was" : `${remaining} pages were`} skipped. Press the button again to retry.`;
  return `Added diagrams to ${saved} lesson pages. Check them on each page before learners see them.`;
}
