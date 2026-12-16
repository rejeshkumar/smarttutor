import { z } from "zod";
import { PAGE_KINDS, PAGE_KIND_LABEL, PROBLEM_TEXT_HELP, parseProblem, problemFromText, type PageKind } from "@/lib/lesson/practice";
import { keyTermsFromText } from "@/lib/lesson/key-terms";
import { ANIMATION_KEYS, Diagram, type LessonVisual } from "@/lib/lesson/visual";

/** Classes offered in SmartTutor. Matches the grades a guardian can pick for a child. */
export const GRADES = ["6", "7", "8", "9", "10", "11", "12"] as const;
export const Grade = z.enum(GRADES);

export const BOARDS = ["CBSE"] as const;
export const ContentStatus = z.enum(["draft", "review", "published", "retired"]);
export type ContentStatus = z.infer<typeof ContentStatus>;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .default(null);

const optionalPage = z
  .union([z.literal(""), z.coerce.number().int().min(1).max(2000)])
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .default(null);

export const SubjectInput = z.object({
  grade: Grade,
  board: z.enum(BOARDS).default("CBSE"),
  subject: z.string().trim().min(1, "Enter a subject name").max(40),
  textbook: z.string().trim().min(1, "Enter the textbook name").max(80),
  edition: optionalText(40),
  version: z.string().trim().min(1).max(40).default("1"),
});

export const SubjectUpdate = SubjectInput.omit({ grade: true, board: true }).extend({
  id: z.uuid(),
  status: ContentStatus,
});

export const ChapterInput = z.object({
  curriculumVersionId: z.uuid(),
  chapterNumber: z.coerce.number().int("Chapter number must be a whole number").min(1).max(99),
  title: z.string().trim().min(1, "Enter a chapter title").max(120),
});

export const ChapterUpdate = ChapterInput.omit({ curriculumVersionId: true }).extend({ id: z.uuid() });

export const SectionInput = z
  .object({
    chapterId: z.uuid(),
    code: z.string().trim().min(1, "Enter a section number, like 7.1").max(12),
    title: z.string().trim().min(1, "Enter a section title").max(120),
    pageStart: optionalPage,
    pageEnd: optionalPage,
  })
  .refine((s) => s.pageStart === null || s.pageEnd === null || s.pageEnd >= s.pageStart, {
    message: "The last page must come after the first page",
    path: ["pageEnd"],
  });

export const SectionUpdate = z
  .object({
    id: z.uuid(),
    code: z.string().trim().min(1).max(12),
    title: z.string().trim().min(1, "Enter a section title").max(120),
    pageStart: optionalPage,
    pageEnd: optionalPage,
  })
  .refine((s) => s.pageStart === null || s.pageEnd === null || s.pageEnd >= s.pageStart, {
    message: "The last page must come after the first page",
    path: ["pageEnd"],
  });

const pageFields = {
  kind: z.enum(PAGE_KINDS).optional().default("teaching"),
  /** A problem page's problem in the editor's "Key: value" text form (lib/lesson/practice.ts). */
  problemText: z.string().max(12000).optional().default(""),
  title: z.string().trim().min(1, "Enter a page title").max(160),
  teachingText: z.string().trim().min(1, "Enter the teaching text").max(8000),
  practicalExample: optionalText(4000),
  activity: optionalText(4000),
  keyPoint: optionalText(1000),
  formula: optionalText(400),
  printedPageRef: optionalText(40),
  /** One "word: meaning" per line. */
  keyTerms: z
    .string()
    .max(3000)
    .optional()
    .default("")
    .transform((raw, ctx) => {
      const parsed = keyTermsFromText(raw);
      if ("error" in parsed) {
        ctx.addIssue({ code: "custom", message: parsed.error });
        return z.NEVER;
      }
      return parsed.terms;
    }),
  status: ContentStatus.default("draft"),
};

/**
 * The page's visual arrives as three inputs: an emoji, a built-in animation and the diagram as
 * JSON (blank for none). They are combined into one stored value, or null when all are empty.
 */
const visualFields = {
  visualIcon: z
    .string()
    .trim()
    .max(16)
    .refine((v) => !/[A-Za-z0-9<>]/.test(v), "The icon should be an emoji")
    .optional()
    .default(""),
  visualAnimation: z
    .union([z.literal(""), z.enum(ANIMATION_KEYS as [string, ...string[]])])
    .optional()
    .default(""),
  visualDiagram: z
    .string()
    .trim()
    .max(6000)
    .optional()
    .default("")
    .transform((raw, ctx) => {
      if (!raw) return null;
      let json: unknown;
      try {
        json = JSON.parse(raw);
      } catch {
        ctx.addIssue({ code: "custom", message: "The diagram isn't valid JSON. Clear the box to remove it." });
        return z.NEVER;
      }
      const parsed = Diagram.safeParse(json);
      if (!parsed.success) {
        ctx.addIssue({ code: "custom", message: `Diagram: ${parsed.error.issues[0]?.message ?? "check its shape"}` });
        return z.NEVER;
      }
      return parsed.data;
    }),
};

function withVisual<T extends { visualIcon: string; visualAnimation: string; visualDiagram: LessonVisual["diagram"] }>(
  p: T,
) {
  const { visualIcon, visualAnimation, visualDiagram, ...rest } = p;
  const visual: LessonVisual | null =
    visualIcon || visualAnimation || visualDiagram
      ? {
          icon: visualIcon || null,
          animation: (visualAnimation || null) as LessonVisual["animation"],
          diagram: visualDiagram,
        }
      : null;
  return { ...rest, visual };
}

/** A problem page needs a problem that can be shown; a teaching page stores none. */
function withPage<T extends { visualIcon: string; visualAnimation: string; visualDiagram: LessonVisual["diagram"]; kind: PageKind; problemText: string }>(
  p: T,
  ctx: z.RefinementCtx,
) {
  const { problemText, ...rest } = withVisual(p);
  if (p.kind === "teaching") return { ...rest, problem: null };
  const problem = parseProblem(p.kind, problemFromText(problemText));
  if (!problem) {
    ctx.addIssue({ code: "custom", message: `The ${PAGE_KIND_LABEL[p.kind].toLowerCase()} is incomplete. ${PROBLEM_TEXT_HELP[p.kind]}` });
    return z.NEVER;
  }
  return { ...rest, problem };
}

export const LessonPageInput = z.object({ sectionId: z.uuid(), ...pageFields, ...visualFields }).transform(withPage);
export const LessonPageUpdate = z.object({ id: z.uuid(), ...pageFields, ...visualFields }).transform(withPage);

/** Questions each section keeps ready for its quick check; a quick check uses 3 of them at random. */
export const QUIZ_POOL_TARGET = 5;

/** Quiz question edit form: options arrive as option0..option5, blanks dropped. */
export const QuizQuestionUpdate = z
  .preprocess(
    (raw) => {
      const r = (raw ?? {}) as Record<string, string>;
      const kept = [0, 1, 2, 3, 4, 5].filter((i) => (r[`option${i}`] ?? "").trim() !== "");
      const options = kept.map((i) => r[`option${i}`].trim());
      // The correct answer is picked by its box; renumber it once blank boxes are dropped.
      const correctOption = kept.indexOf(Number(r.correctOption ?? -1));
      return { ...r, options, correctOption };
    },
    z.object({
      id: z.uuid(),
      prompt: z.string().trim().min(1, "Enter the question").max(1000),
      options: z.array(z.string().max(300)).min(2, "Give at least two options"),
      correctOption: z.number().int().min(0, "Pick which option is correct (it can't be a blank one)"),
      explanation: optionalText(2000),
      difficulty: z
        .union([z.literal(""), z.enum(["easy", "medium", "hard"])])
        .transform((v) => (v === "" ? null : v))
        .nullable()
        .default(null),
      sectionId: z
        .union([z.literal(""), z.uuid()])
        .transform((v) => (v === "" ? null : v))
        .nullable()
        .default(null),
      status: ContentStatus.default("draft"),
    }),
  );

export const MoveInput = z.object({ id: z.uuid(), direction: z.enum(["up", "down"]) });

/** URL-safe slug. Learners open chapters at /learn/<slug>, so slugs must be unique. */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/** Slug for a chapter, prefixed by class and subject so different classes never collide. */
export function chapterSlug(grade: string, subject: string, title: string): string {
  return slugify(`g${grade} ${subject} ${title}`) || "chapter";
}

/** First slug in base, base-2, base-3… that is not already taken. */
export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  for (let n = 2; ; n++) {
    const candidate = `${base}-${n}`;
    if (!used.has(candidate)) return candidate;
  }
}

/** Index of the neighbour to swap with when moving an item, or -1 when it cannot move. */
export function neighbourIndex(length: number, index: number, direction: "up" | "down"): number {
  const target = direction === "up" ? index - 1 : index + 1;
  return index < 0 || target < 0 || target >= length ? -1 : target;
}

/** Turns FormData into a plain object for zod (empty optional fields arrive as ""). */
export function formObject(form: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (typeof v === "string") out[k] = v;
  return out;
}

// ---------------------------------------------------------------------------
// Chapter textbook PDFs (private "textbooks" Storage bucket)
// ---------------------------------------------------------------------------
export const TEXTBOOK_BUCKET = "textbooks";
export const MAX_PDF_BYTES = 50 * 1024 * 1024;

/** Problem with a chosen file, or null when it can be uploaded. */
export function pdfFileProblem(file: { name: string; type: string; size: number }): string | null {
  const looksPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!looksPdf) return "Choose a PDF file.";
  if (file.size <= 0) return "That file is empty.";
  if (file.size > MAX_PDF_BYTES) return "That PDF is larger than 50 MB. Upload a single chapter instead of the whole book.";
  return null;
}

/**
 * Chapter number from a PDF's file name, for bulk uploads: "iesc107.pdf" (NCERT: book code
 * then two-digit chapter) gives 7, "Chapter 12.pdf" gives 12. Null when there is no number,
 * such as NCERT's front-matter file "iesc1ps.pdf".
 */
export function chapterNumberFromFileName(fileName: string): number | null {
  const base = fileName.replace(/\.pdf$/i, "");
  // NCERT extras put letters where the chapter goes: appendices (jemh1a1), answers (jemh1an),
  // front matter (jesc1ps). They are not chapters.
  if (/^[a-z]{4}\d[a-z]/i.test(base)) return null;
  const digits = base.match(/(\d+)$/)?.[1];
  if (!digits) return null;
  // NCERT codes run book number and chapter together (iesc1 + 07), so keep the last two digits.
  const n = Number(digits.length > 2 ? digits.slice(-2) : digits);
  return n >= 1 && n <= 99 ? n : null;
}

/** NCERT subject letters in a file code ("jesc101" is sc, "jemh101" is mh) by subject name. */
const NCERT_SUBJECT_LETTERS: { match: RegExp; letters: string; label: string }[] = [
  { match: /science/i, letters: "sc", label: "Science" },
  { match: /math/i, letters: "mh", label: "Maths" },
];

/**
 * Why an NCERT file can't belong to this subject, or null. Catches a Maths book (jemh…) picked
 * on a Science subject and the other way round; other names are not checked.
 */
export function ncertSubjectMismatch(fileName: string, subject: string): string | null {
  const m = fileName.match(/^[a-z]{2}([a-z]{2})\d/i);
  if (!m) return null;
  const expected = NCERT_SUBJECT_LETTERS.find((s) => s.match.test(subject));
  const actual = NCERT_SUBJECT_LETTERS.find((s) => s.letters === m[1].toLowerCase());
  if (!expected || !actual || expected === actual) return null;
  return `Skipped: ${fileName} is an NCERT ${actual.label} file, not ${expected.label}.`;
}

/**
 * Book part from an NCERT chapter file name: "iemh201.pdf" is file 01 of part 2. NCERT restarts
 * file numbers at 01 in each later part of a book (Maths Part II's chapter 9 is iemh201.pdf),
 * so a part above 1 needs the admin to say which chapter file 01 is. Null for other names.
 */
export function ncertBookPart(fileName: string): number | null {
  const m = fileName.match(/^[a-z]{4}(\d)(\d{2})\.pdf$/i);
  return m ? Number(m[1]) : null;
}

/**
 * Chapter numbers for a bulk upload. Files from a later NCERT book part (see ncertBookPart) are
 * shifted so that their file 01 becomes `laterPartStart`; every other file keeps the number in
 * its name.
 */
export function planChapterNumbers(fileNames: string[], laterPartStart: number | null): (number | null)[] {
  return fileNames.map((name) => {
    const n = chapterNumberFromFileName(name);
    if (n === null || laterPartStart === null || (ncertBookPart(name) ?? 1) < 2) return n;
    const shifted = laterPartStart - 1 + n;
    return shifted <= 99 ? shifted : null;
  });
}

/** Storage path for a chapter's PDF: chapters/<chapterId>/<timestamp>-<safe-name>.pdf */
export function chapterPdfPath(chapterId: string, fileName: string, now = Date.now()): string {
  const base = slugify(fileName.replace(/\.pdf$/i, "")) || "chapter";
  return `chapters/${chapterId}/${now}-${base}.pdf`;
}

export const ChapterPdfRecord = z
  .object({
    chapterId: z.uuid(),
    path: z.string().max(300),
    fileName: z.string().trim().min(1).max(200),
    size: z.coerce.number().int().positive().max(MAX_PDF_BYTES),
  })
  .refine((r) => /^chapters\/[0-9a-f-]{36}\/[0-9]+-[a-z0-9-]+\.pdf$/.test(r.path) && r.path.startsWith(`chapters/${r.chapterId}/`), {
    message: "That upload doesn't belong to this chapter.",
    path: ["path"],
  });

/**
 * A question the AI check rejects is retired with its reason kept at the start of its
 * explanation, so the review list can show why. Restoring it takes the note off again.
 */
const AI_CHECK_NOTE = /^\[AI check: ([^\]]*)\] ?/;

export function withAiCheckNote(explanation: string | null, problem: string): string {
  const reason = problem.replace(/[\[\]]/g, "").slice(0, 200);
  return `[AI check: ${reason}] ${withoutAiCheckNote(explanation) ?? ""}`.trim().slice(0, 2000);
}

export function withoutAiCheckNote(explanation: string | null): string | null {
  if (!explanation) return explanation;
  return explanation.replace(AI_CHECK_NOTE, "") || null;
}

export function aiCheckNote(explanation: string | null): string | null {
  return explanation?.match(AI_CHECK_NOTE)?.[1] ?? null;
}
