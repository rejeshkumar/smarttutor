/**
 * How the saved question bank is written. Pure code (no server imports) so it is unit-tested.
 *
 * Each chapter file lists its questions by kind. Rules for writing them:
 * - Only ever ADD questions at the END of a list: a question's id is its place in the list
 *   ("m9-3-mcq-4"), and papers remember the ids so a learner gets fresh questions next time.
 * - mcq: the right answer is written first; the paper shuffles the options, so an explanation never
 *   names an option by its letter, and no option says "all of the above" or "both of these".
 * - Schemes are one line, "½ Correct formula | 1 Substitution | ½ Answer", adding up to the marks.
 */
import type { MarkingPoint } from "@/lib/exam/paper";

export type BankMcq = { prompt: string; /** The right one first. */ options: [string, string, string, string]; explanation: string };
export type BankAr = { assertion: string; reason: string; /** Index into ASSERTION_REASON_OPTIONS. */ correct: 0 | 1 | 2 | 3; explanation: string };
export type BankWritten = { prompt: string; answer: string; points: MarkingPoint[] };
export type BankCase = { title: string; stem: string; i: BankWritten; ii: BankWritten; iii: BankWritten; iiiOr: BankWritten };

export type BankChapter = {
  /** Matched on the chapter's title, so it works whatever order a book numbers its chapters. */
  match: RegExp;
  mcq: BankMcq[];
  ar: BankAr[];
  two: BankWritten[];
  three: BankWritten[];
  five: BankWritten[];
  cases: BankCase[];
  /**
   * Class 10 Maths: the harder questions, by their number in each list (from 1, as in question ids).
   * A Maths Basic paper uses them only after the direct ones.
   */
  stretch?: Partial<Record<"mcq" | "ar" | "two" | "three" | "five", number[]>>;
};

const HALVES: Record<string, number> = { "½": 0.5, "1": 1, "1½": 1.5, "2": 2, "2½": 2.5, "3": 3 };

/** "½ Correct formula | 1½ Working" to marking points. Throws on a typo, so the tests catch it. */
export function points(line: string): MarkingPoint[] {
  return line.split(" | ").map((part) => {
    const m = part.trim().match(/^(\d?½|\d)\s+(.+)$/);
    const marks = m ? HALVES[m[1]] : undefined;
    if (!m || !marks) throw new Error(`Bad marking point: "${part.trim()}"`);
    return { point: m[2], marks };
  });
}

export function mcq(prompt: string, right: string, wrong1: string, wrong2: string, wrong3: string, explanation: string): BankMcq {
  return { prompt, options: [right, wrong1, wrong2, wrong3], explanation };
}

/** correct: 0 both true, R explains A; 1 both true, R doesn't explain A; 2 only A true; 3 only R true. */
export function ar(assertion: string, reason: string, correct: 0 | 1 | 2 | 3, explanation: string): BankAr {
  return { assertion, reason, correct, explanation };
}

export function q(prompt: string, answer: string, scheme: string): BankWritten {
  return { prompt, answer, points: points(scheme) };
}

type Part = [prompt: string, answer: string, scheme?: string];
export function caseStudy(title: string, stem: string, i: Part, ii: Part, iii: [string, string, string], iiiOr: [string, string, string]): BankCase {
  const part = ([prompt, answer, scheme]: Part) => q(prompt, answer, scheme ?? "1 Correct answer");
  return { title, stem, i: part(i), ii: part(ii), iii: part(iii), iiiOr: part(iiiOr) };
}
