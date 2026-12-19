/**
 * Past-paper tags in a section's contents: which lesson page each past board question belongs
 * to, and the short tag the contents show for it ("Asked in 2026 paper", "Q1 · 1 mark · Also in
 * 3 sets"). Board questions are matched to a section (by the AI, reviewed by an admin); the page
 * inside the section is picked here by word overlap, so no extra data is stored. Pure, so it is
 * unit-tested in tests/unit/board-tags.test.ts.
 */
import { teachingScore, type TeachingPage } from "@/lib/lesson/teaching-page";
import { marksText, yearsText, type Asked } from "./papers";

/** A question needs at least this much overlap with a page to be tagged on it. */
export const MIN_PAGE_SCORE = 3;

/** The page of the section that the question tests most, or null when none clearly fits. */
export function boardPageFor(questionText: string, pages: TeachingPage[]): string | null {
  let best: string | null = null;
  let bestScore = MIN_PAGE_SCORE - 1;
  for (const page of pages) {
    const score = teachingScore(questionText, page);
    if (score > bestScore) {
      best = page.id;
      bestScore = score;
    }
  }
  return best;
}

type Group = { question: { id: string; marks: number }; asked: Asked[] };

/** The tag and the line under it for the past-paper questions of one page. */
export function pageTag(all: Group[]): { label: string; detail: string } | null {
  const groups = all.filter((g) => g.asked.length > 0);
  if (groups.length === 0) return null;
  const asked = groups.flatMap((g) => g.asked);
  const newest = Math.max(...asked.map((a) => a.year));
  if (groups.length === 1) {
    const g = groups[0];
    const latest = [...g.asked].sort((a, b) => b.year - a.year)[0];
    const marks = g.question.marks;
    const others = g.asked.length - 1;
    const parts = [`Q${latest.questionNumber}`, `${marksText(marks)} ${marks === 1 ? "mark" : "marks"}`];
    if (others > 0) parts.push(`Also in ${others} ${others === 1 ? "set" : "sets"}`);
    return { label: `Asked in ${newest} paper`, detail: parts.join(" · ") };
  }
  return { label: `${groups.length} past-paper questions`, detail: `Asked in ${yearsText(asked)}` };
}

/** "2 from past papers" on a section's quick check. */
export function quickCheckTag(count: number): string | null {
  return count > 0 ? `${count} from past papers` : null;
}
