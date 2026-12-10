/**
 * Past CBSE board papers: pure helpers (no server code) for picking the right files out of
 * CBSE's zip downloads, pairing each paper with its marking scheme, and grouping repeated
 * questions. Unit-tested in tests/board-papers.test.ts.
 *
 * CBSE publishes each year's papers as one zip per subject with every set in it (31-1-1,
 * 31-1-2, … for Science; 30-x-y for Maths Standard), and the marking schemes as another zip,
 * usually one file per region ("31-1-1 to 3"), sometimes one per set. File names are not
 * consistent from year to year, so matching is by the numbers in the name.
 */

export const BOARD_EXAMS = ["main", "supplementary"] as const;
export type BoardExam = (typeof BOARD_EXAMS)[number];

export const BOARD_EXAM_LABEL: Record<BoardExam, string> = {
  main: "Board exam",
  supplementary: "Supplementary exam",
};

/** CBSE's official pages that list every year's papers and marking schemes. */
export const CBSE_PAPERS_PAGE = "https://www.cbse.gov.in/cbsenew/question-paper.html";
export const CBSE_SCHEMES_PAGE = "https://www.cbse.gov.in/cbsenew/marking-scheme.html";

/** Files we never import: other languages and the papers for visually impaired candidates. */
const SKIP = /hindi|urdu|punjabi|gujarati|marathi|bengali|tamil|telugu|kannada|malayalam|odia|assamese|blind|visually|\bVI\b|for vi\b|[-_ (]B[-_ )]|\(B\)|\bB_5\b/i;

export function isEnglishPaperFile(name: string): boolean {
  const base = baseName(name);
  if (!base.toLowerCase().endsWith(".pdf")) return false;
  return !SKIP.test(base) && !/(^|\/)\./.test(name);
}

export function baseName(path: string): string {
  return path.split(/[\\/]/).pop() ?? path;
}

export type SetCode = { series: number; region: number; set: number | null };

/**
 * The set code in a question paper's file name: "31-1-1_Science.pdf", "31_4_1_ Science.pdf",
 * "30-2-3_Mathematics Standard.pdf" → {series 31, region 1, set 1}.
 */
export function paperSetCode(name: string): SetCode | null {
  const m = baseName(name).match(/(?:^|[^0-9])(\d{2,3})\s*[-_./]\s*(\d)\s*[-_./]\s*(\d)(?![0-9])/);
  if (!m) return null;
  return { series: Number(m[1]), region: Number(m[2]), set: Number(m[3]) };
}

/**
 * The region (and set, when the scheme is for one set) a marking scheme file covers:
 * "X_086_31-1-1 to 3 Science_MS.pdf" → region 1; "X_MS_041_Mathematics Standard_30-4-2_2024-25.pdf"
 * → region 4 set 2; "X_086 Set-1 (31.1.1 to 31.1.3) in ENGLISH.pdf" → region 1;
 * "science (English) set no. 1.pdf" → region 1; "X-086-31-4 -MS-UNSIGNED ALL SET....pdf" → region 4;
 * "X_086_31_2_MS UNSIGNED (1).pdf" → region 2.
 */
export function schemeRegion(name: string, series: number): { region: number; set: number | null } | null {
  const base = baseName(name);
  const s = String(series);
  const full = base.match(new RegExp(`(?:^|[^0-9])${s}\\s*[-_.]\\s*(\\d)\\s*[-_.]\\s*(\\d)(?![0-9])(\\s*to\\b)?`, "i"));
  if (full) return { region: Number(full[1]), set: full[3] ? null : Number(full[2]) };
  const region = base.match(new RegExp(`(?:^|[^0-9])${s}\\s*[-_.]\\s*(\\d)(?![0-9])`));
  if (region) return { region: Number(region[1]), set: null };
  const set = base.match(/set\s*[-.]?\s*(?:no\.?\s*)?(\d)(?![0-9])/i);
  if (set) return { region: Number(set[1]), set: null };
  return null;
}

/** "31/1/1" as printed on the paper. */
export function formatSetCode(code: SetCode): string {
  return code.set === null ? `${code.series}/${code.region}` : `${code.series}/${code.region}/${code.set}`;
}

export type PaperFile = { name: string; setCode: SetCode };
export type SchemeFile = { name: string; region: number; set: number | null };

/** Question papers found among the files, sorted by set code; skips other languages and repeats. */
export function findPapers(names: string[]): PaperFile[] {
  const seen = new Set<string>();
  const out: PaperFile[] = [];
  for (const name of names) {
    if (!isEnglishPaperFile(name)) continue;
    const setCode = paperSetCode(name);
    if (!setCode) continue;
    const key = formatSetCode(setCode);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name, setCode });
  }
  return out.sort(
    (a, b) => a.setCode.series - b.setCode.series || a.setCode.region - b.setCode.region || (a.setCode.set ?? 0) - (b.setCode.set ?? 0),
  );
}

/** Marking scheme files found among the files, for one paper series (31 Science, 30 Maths). */
export function findSchemes(names: string[], series: number): SchemeFile[] {
  return names.flatMap((name) => {
    if (!isEnglishPaperFile(name)) return [];
    const r = schemeRegion(name, series);
    return r ? [{ name, ...r }] : [];
  });
}

/** The marking scheme for a paper: one for exactly its set, else the one for its region. */
export function schemeFor(paper: SetCode, schemes: SchemeFile[]): SchemeFile | null {
  return (
    schemes.find((s) => s.region === paper.region && s.set === paper.set) ??
    schemes.find((s) => s.region === paper.region && s.set === null) ??
    null
  );
}

/**
 * The sets to import by default: the first set of each region. Sets of one region share most of
 * their questions (reordered), so one per region gives the variety without many repeats.
 */
export function defaultSets(papers: PaperFile[]): Set<string> {
  const regions = new Set<number>();
  const picked = new Set<string>();
  for (const p of papers) {
    if (regions.has(p.setCode.region)) continue;
    regions.add(p.setCode.region);
    picked.add(formatSetCode(p.setCode));
  }
  return picked;
}

// ---------------------------------------------------------------------------
// Repeated questions: the same question asked in several sets or years is shown once, with
// every year it was asked.
// ---------------------------------------------------------------------------
const STOP = new Set("a an the of and or to in is are be by for on with as at it its this that which what why how give".split(" "));

export function questionWords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/\([a-d]\)/g, " ")
      .split(/[^a-z0-9²³√π°]+/)
      .filter((w) => w.length > 1 && !STOP.has(w)),
  );
}

/** Word overlap (Jaccard) of two questions, 0 to 1. */
export function similarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const w of a) if (b.has(w)) shared++;
  return shared / (a.size + b.size - shared);
}

/** Questions this alike are treated as the same question asked again. */
export const SAME_QUESTION = 0.8;

export type Asked = { year: number; exam: string; setCode: string; questionNumber: string };

/**
 * Groups repeats (same marks, nearly the same words). Each group keeps the newest question's
 * text and lists every time it was asked, newest first. Input order is kept for group order.
 */
export function groupRepeats<T extends { prompt: string; marks: number; year: number; exam: string; setCode: string; questionNumber: string }>(
  questions: T[],
): Array<{ question: T; asked: Asked[] }> {
  const groups: Array<{ question: T; words: Set<string>; asked: Asked[] }> = [];
  for (const q of questions) {
    const words = questionWords(q.prompt);
    const match = groups.find((g) => g.question.marks === q.marks && similarity(g.words, words) >= SAME_QUESTION);
    const asked = { year: q.year, exam: q.exam, setCode: q.setCode, questionNumber: q.questionNumber };
    if (match) {
      match.asked.push(asked);
      if (q.year > match.question.year) {
        match.question = q;
        match.words = words;
      }
    } else groups.push({ question: q, words, asked: [asked] });
  }
  return groups.map((g) => ({
    question: g.question,
    asked: g.asked.sort((a, b) => b.year - a.year || a.setCode.localeCompare(b.setCode)),
  }));
}

/** "2025, 2024 and 2023" (each year once). */
export function yearsText(asked: Asked[]): string {
  const years = [...new Set(asked.map((a) => a.year))].sort((a, b) => b - a).map(String);
  if (years.length <= 1) return years[0] ?? "";
  return `${years.slice(0, -1).join(", ")} and ${years[years.length - 1]}`;
}

/** "½", "1", "1½" for marks. */
export function marksText(marks: number): string {
  const whole = Math.floor(marks);
  const half = marks - whole >= 0.5;
  if (whole === 0) return half ? "½" : "0";
  return `${whole}${half ? "½" : ""}`;
}

/** Where an uploaded paper or marking scheme is kept in the private "textbooks" bucket. */
export function boardFilePath(subjectId: string, year: number, fileName: string, now = Date.now()): string {
  const base =
    baseName(fileName)
      .replace(/\.pdf$/i, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "paper";
  return `board-papers/${subjectId}/${year}-${now}-${base}.pdf`;
}

export const BOARD_PATH = /^board-papers\/[0-9a-f-]{36}\/\d{4}-\d+-[a-z0-9-]+\.pdf$/;
