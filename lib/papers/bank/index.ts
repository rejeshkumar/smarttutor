import type { BankChapter } from "./define";
import { MATHS_10 } from "./maths-10";
import { MATHS_9 } from "./maths-9";
import { SCIENCE_10 } from "./science-10";
import { SCIENCE_9 } from "./science-9";

/**
 * The saved question bank: papers for these books are put together from it at once, with no AI
 * request and no cost. Subjects that aren't here still have their papers written by AI.
 * Import this only from server code: it holds every answer.
 */
type BankBook = { code: string; grade: string; style: "maths" | "science"; chapters: BankChapter[] };

export const BANK_BOOKS: BankBook[] = [
  { code: "m9", grade: "9", style: "maths", chapters: MATHS_9 },
  { code: "m10", grade: "10", style: "maths", chapters: MATHS_10 },
  { code: "s10", grade: "10", style: "science", chapters: SCIENCE_10 },
  { code: "s9", grade: "9", style: "science", chapters: SCIENCE_9 },
];

/** A chapter's saved questions, with the code its question ids start with ("m9-3"). */
export type FoundChapter = { code: string; bank: BankChapter };

export function bankChapter(grade: string, style: "maths" | "science", title: string): FoundChapter | null {
  const book = BANK_BOOKS.find((b) => b.grade === grade && b.style === style);
  if (!book) return null;
  const i = book.chapters.findIndex((c) => c.match.test(title.trim()));
  return i < 0 ? null : { code: `${book.code}-${i + 1}`, bank: book.chapters[i] };
}
