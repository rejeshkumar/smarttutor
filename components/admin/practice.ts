"use client";
import { addMathsPractice } from "@/app/admin/practice-actions";

export type PracticeResult = { error?: string; saved: number; remaining: number };

/**
 * Add AI worked examples and practice to a Maths chapter two sections at a time, until every
 * section has them, a call fails, or a call adds nothing (a section with nothing to solve, such as
 * a history introduction, gets no pages, so the loop can't run forever).
 */
export async function addChapterPractice(
  chapterId: string,
  onProgress?: (saved: number, remaining: number) => void,
): Promise<PracticeResult> {
  let saved = 0;
  for (;;) {
    const form = new FormData();
    form.set("chapterId", chapterId);
    const result = await addMathsPractice({}, form);
    saved += result.saved ?? 0;
    if (result.error) return { error: result.error, saved, remaining: result.remaining ?? -1 };
    const remaining = result.remaining ?? 0;
    onProgress?.(saved, remaining);
    if (remaining === 0 || !result.saved) return { saved, remaining };
  }
}

export function practiceSummary({ error, saved, remaining }: PracticeResult): string {
  if (error) return saved > 0 ? `Added ${saved} pages, then: ${error}` : error;
  if (saved === 0 && remaining === 0) return "Every section already has worked examples.";
  const skipped =
    remaining > 0
      ? ` ${remaining === 1 ? "1 section" : `${remaining} sections`} got none (nothing to solve there, or the AI skipped it); press the button again to retry.`
      : "";
  return `Added ${saved} worked-example and practice pages as drafts.${skipped} Check each one against the book, then publish the chapter.`;
}
