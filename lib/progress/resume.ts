export type LessonPageRef = { id: string; sectionId: string; order: number };
export type ProgressRef = {
  lessonPageId: string;
  completionStatus: "in_progress" | "completed";
  lastSeenAt: string;
};

/**
 * Where a student should resume a chapter: the page they last viewed. If they had
 * completed that page, move to the next page in order (staying on the last page at the end).
 * With no progress, start at the first page.
 */
export function pickResumePage(pages: LessonPageRef[], progress: ProgressRef[]): string | null {
  if (pages.length === 0) return null;
  const ordered = [...pages].sort((a, b) => a.order - b.order);
  const known = new Set(ordered.map((p) => p.id));
  const relevant = progress.filter((p) => known.has(p.lessonPageId));
  if (relevant.length === 0) return ordered[0].id;

  const latest = relevant.reduce((a, b) => (Date.parse(b.lastSeenAt) > Date.parse(a.lastSeenAt) ? b : a));
  const idx = ordered.findIndex((p) => p.id === latest.lessonPageId);
  if (latest.completionStatus === "completed" && idx < ordered.length - 1) return ordered[idx + 1].id;
  return ordered[idx].id;
}

/** Fraction of pages completed, 0..1. */
export function completionRatio(pages: LessonPageRef[], progress: ProgressRef[]): number {
  if (pages.length === 0) return 0;
  const done = new Set(progress.filter((p) => p.completionStatus === "completed").map((p) => p.lessonPageId));
  return pages.filter((p) => done.has(p.id)).length / pages.length;
}
