/**
 * Guess papers: ready-made papers of likely board questions that an admin uploads as a file.
 * Learners sit a whole paper as a board-style paper, or practise its questions chapter by chapter.
 * Pure code (no server imports) so it is unit-tested. Import it only from server code: the
 * question bank it finds chapters with holds answers.
 */
import { z } from "zod";
import { bankChapter } from "./bank";
import { ASSERTION_REASON_OPTIONS, type SectionId } from "./blueprint";
import { paperMarks, type BoardPaper, type PaperItem, type PaperKey, type WrittenKey } from "./paper";
import { figureOnLine } from "./rich-text";
import { DISCIPLINES, DISCIPLINE_NAMES, scienceChapter, scienceInstructions, type Discipline } from "./science";

export const GUESS_FILE_FORMAT = "smarttutor-guess-papers-1";
export const GUESS_PAPER_MARKS = 80;
export const GUESS_PAPER_MINUTES = 180;

/** Most steps one answer's marking scheme may have (half a mark each in a 5-mark answer, and two spare). */
const MAX_STEPS = 12;

const Text = z
  .string()
  .trim()
  .min(1)
  .max(4000)
  .refine((t) => t.split("\n").every((line) => figureOnLine(line) !== undefined), "names a figure SmartTutor doesn't have");
const Written = z.object({
  prompt: Text,
  answer: Text,
  points: z.array(z.object({ point: z.string().trim().min(1).max(500), marks: z.number().positive().max(5).multipleOf(0.5) })).min(1).max(MAX_STEPS),
});
const base = { number: z.number().int().min(1).max(60), chapter: z.string().trim().min(1).max(120) };
const Mark = z.literal(1);
const Correct = z.number().int().min(0).max(3);
const Question = z.discriminatedUnion("kind", [
  z.object({ ...base, kind: z.literal("mcq"), marks: Mark, prompt: Text, options: z.array(z.string().trim().min(1).max(600)).length(4), correct: Correct, explanation: Text }),
  z.object({ ...base, kind: z.literal("assertion_reason"), marks: Mark, prompt: Text, correct: Correct, explanation: Text }),
  z.object({ ...base, kind: z.literal("written"), marks: z.number().int().min(2).max(5), ...Written.shape, or: Written.nullable() }),
  // Parts (i), (ii), (iii) and the OR question of part (iii).
  z.object({ ...base, kind: z.literal("case"), marks: z.literal(4), title: z.string().trim().min(1).max(120), stem: Text, parts: z.array(Written).length(4) }),
]);
const GuessPaperSchema = z.object({ number: z.number().int().min(1).max(50), title: z.string().trim().min(1).max(120), questions: z.array(Question).min(1).max(60) });
const GuessFile = z.object({
  format: z.literal(GUESS_FILE_FORMAT),
  grade: z.enum(["9", "10"]),
  subject: z.literal("science"),
  papers: z.array(GuessPaperSchema).min(1).max(20),
});

export type GuessWritten = z.infer<typeof Written>;
export type GuessQuestion = z.infer<typeof Question>;
export type GuessPaper = z.infer<typeof GuessPaperSchema>;
export type GuessFileData = z.infer<typeof GuessFile>;

/** A chapter as guess papers know it: its code in the question bank ("s10-5"), found by title. */
export function chapterCode(grade: string, title: string): string | null {
  return bankChapter(grade, "science", title)?.code ?? null;
}

const steps = (w: GuessWritten) => w.points.reduce((n, p) => n + p.marks, 0);

/** What is wrong with one paper, in words an admin can act on. */
function problems(paper: GuessPaper, grade: string): string[] {
  const out: string[] = [];
  const at = (q: GuessQuestion) => `${paper.title}, question ${q.number}`;
  let seen: Discipline = DISCIPLINES[0];
  paper.questions.forEach((q, i) => {
    if (q.number !== i + 1) out.push(`${at(q)}: the questions must be numbered 1, 2, 3 and so on.`);
    if (!chapterCode(grade, q.chapter)) out.push(`${at(q)}: there is no chapter called "${q.chapter}".`);
    const d = scienceChapter(grade, q.chapter).discipline;
    if (DISCIPLINES.indexOf(d) < DISCIPLINES.indexOf(seen)) out.push(`${at(q)}: Biology comes first, then Chemistry, then Physics.`);
    else seen = d;
    if (q.kind === "written") {
      for (const w of [q, q.or]) if (w && steps(w) !== q.marks) out.push(`${at(q)}: the marking steps add up to ${steps(w)}, not ${q.marks}.`);
    }
    if (q.kind === "case") {
      q.parts.forEach((p, n) => {
        const marks = n < 2 ? 1 : 2;
        if (steps(p) !== marks) out.push(`${at(q)}: the marking steps of part ${n + 1} add up to ${steps(p)}, not ${marks}.`);
      });
    }
  });
  const total = paper.questions.reduce((n, q) => n + q.marks, 0);
  if (total !== GUESS_PAPER_MARKS) out.push(`${paper.title}: the marks add up to ${total}, not ${GUESS_PAPER_MARKS}.`);
  return out;
}

/** Read and check an uploaded file. Nothing is saved unless every paper in it is right. */
export function parseGuessFile(text: string): { ok: true; file: GuessFileData } | { ok: false; errors: string[] } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, errors: ["That file isn't a guess papers file (.json)."] };
  }
  const parsed = GuessFile.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(" › ") || "File"}: ${i.message}`) };
  }
  const { papers, grade } = parsed.data;
  const errors = papers.flatMap((p) => problems(p, grade));
  if (new Set(papers.map((p) => p.number)).size !== papers.length) errors.push("Two papers in the file have the same number.");
  return errors.length > 0 ? { ok: false, errors: errors.slice(0, 5) } : { ok: true, file: parsed.data };
}

/** A paper saved in the database. */
export function parseGuessPaper(raw: unknown): GuessPaper | null {
  const p = GuessPaperSchema.safeParse(raw);
  return p.success ? p.data : null;
}

/** The id a sat guess paper keeps in paper.bank, to find a learner's tries at each paper. */
export const guessId = (number: number) => `guess-${number}`;
export function guessNumber(bank: unknown): number | null {
  const m = Array.isArray(bank) && typeof bank[0] === "string" ? bank[0].match(/^guess-(\d+)$/) : null;
  return m ? Number(m[1]) : null;
}

type BookChapter = { id: string; number: number; title: string };

/** The guess paper as a board-style paper with its key, laid out in subject sections as CBSE does. */
export function guessToBoardPaper(guess: GuessPaper, grade: string, book: BookChapter[]): { paper: BoardPaper; key: PaperKey; chapterIds: string[] } {
  const inBook = new Map(book.map((c) => [chapterCode(grade, c.title), c]));
  const present = DISCIPLINES.filter((d) => guess.questions.some((q) => scienceChapter(grade, q.chapter).discipline === d));
  const LETTERS: SectionId[] = ["A", "B", "C"];
  const paper: BoardPaper = { cases: [], items: [], bank: [guessId(guess.number)] };
  const key: PaperKey = {};
  const chapterIds = new Set<string>();

  for (const q of guess.questions) {
    const code = chapterCode(grade, q.chapter);
    const chapter = inBook.get(code);
    if (chapter) chapterIds.add(chapter.id);
    const shared = {
      number: q.number,
      section: LETTERS[present.indexOf(scienceChapter(grade, q.chapter).discipline)],
      chapter: chapter?.number ?? Number(code?.split("-")[1] ?? 0),
    };
    const id = `q${q.number}`;
    if (q.kind === "mcq" || q.kind === "assertion_reason") {
      const options = q.kind === "mcq" ? q.options : [...ASSERTION_REASON_OPTIONS];
      paper.items.push({ ...shared, id, part: null, kind: q.kind, marks: 1, prompt: q.prompt, options, or_prompt: null });
      key[id] = { correct_option: q.correct, explanation: q.explanation };
    } else if (q.kind === "written") {
      paper.items.push({ ...shared, id, part: null, kind: "written", marks: q.marks, prompt: q.prompt, options: null, or_prompt: q.or?.prompt ?? null });
      key[id] = writtenKey(q, q.or);
    } else {
      paper.cases.push({ number: q.number, title: q.title, stem: q.stem });
      (["i", "ii", "iii"] as const).forEach((part, n) => {
        const or = part === "iii" ? q.parts[3] : null;
        paper.items.push({ ...shared, id: `${id}${part}`, part, kind: "written", marks: n < 2 ? 1 : 2, prompt: q.parts[n].prompt, options: null, or_prompt: or?.prompt ?? null });
        key[`${id}${part}`] = writtenKey(q.parts[n], or);
      });
    }
  }

  const sections = present.map((d, i) => {
    const items = paper.items.filter((x) => x.section === LETTERS[i]);
    return { id: LETTERS[i], name: DISCIPLINE_NAMES[d], marks: paperMarks(items), questions: new Set(items.map((x: PaperItem) => x.number)).size };
  });
  paper.layout = { style: "science", sections: sections.map(({ id, name }) => ({ id, name })), instructions: scienceInstructions({ sections }) };
  return { paper, key, chapterIds: [...chapterIds] };
}

function writtenKey(q: GuessWritten, or: GuessWritten | null): WrittenKey {
  return { model_answer: q.answer, marking_points: q.points, or: or ? { model_answer: or.answer, marking_points: or.points } : null };
}

// ---------------------------------------------------------------------------
// By chapter
// ---------------------------------------------------------------------------
export type GuessChapter = { code: string; title: string; discipline: Discipline; questions: number; marks: number };

/** Every chapter with questions in the papers: how many, and the marks they carry, in book order. */
export function guessChapters(papers: GuessPaper[], grade: string): GuessChapter[] {
  const found = new Map<string, GuessChapter>();
  for (const q of papers.flatMap((p) => p.questions)) {
    const code = chapterCode(grade, q.chapter);
    if (!code) continue;
    const c = found.get(code) ?? { code, title: q.chapter, discipline: scienceChapter(grade, q.chapter).discipline, questions: 0, marks: 0 };
    c.questions += 1;
    c.marks += q.marks;
    found.set(code, c);
  }
  const order = (c: GuessChapter) => Number(c.code.split("-")[1]);
  return [...found.values()].sort((a, b) => order(a) - order(b));
}

/** A question to practise, as the learner gets it: no answers. */
export type PracticeQuestion = {
  /** Paper and question number: "2-14". */
  ref: string;
  source: string;
  marks: number;
  prompt: string;
  options: string[] | null;
  or: string | null;
  case: { title: string; parts: string[] } | null;
};
export type PracticeAnswer =
  | { kind: "mcq"; correct: number; explanation: string }
  /** The answer, then the OR question's; a case has four: (i), (ii), (iii) and the OR of (iii). */
  | { kind: "written"; answers: Array<Omit<GuessWritten, "prompt">> };

/** A chapter's questions from all the papers, short ones first. */
export function practiceQuestions(papers: GuessPaper[], grade: string, code: string): PracticeQuestion[] {
  return papers
    .flatMap((p) => p.questions.filter((q) => chapterCode(grade, q.chapter) === code).map((q) => ({ p, q })))
    .sort((a, b) => a.q.marks - b.q.marks || a.p.number - b.p.number || a.q.number - b.q.number)
    .map(({ p, q }) => ({
      ref: `${p.number}-${q.number}`,
      source: `${p.title}, Q${q.number}`,
      marks: q.marks,
      prompt: q.kind === "case" ? q.stem : q.prompt,
      options: q.kind === "mcq" ? q.options : q.kind === "assertion_reason" ? [...ASSERTION_REASON_OPTIONS] : null,
      or: q.kind === "written" ? (q.or?.prompt ?? null) : null,
      case: q.kind === "case" ? { title: q.title, parts: q.parts.map((x) => x.prompt) } : null,
    }));
}

export function practiceAnswer(papers: GuessPaper[], ref: string): PracticeAnswer | null {
  const [paper, number] = ref.split("-").map(Number);
  const q = papers.find((p) => p.number === paper)?.questions.find((x) => x.number === number);
  if (!q) return null;
  if (q.kind === "mcq" || q.kind === "assertion_reason") return { kind: "mcq", correct: q.correct, explanation: q.explanation };
  const written = q.kind === "case" ? q.parts : q.or ? [q, q.or] : [q];
  return { kind: "written", answers: written.map(({ answer, points }) => ({ answer, points })) };
}
