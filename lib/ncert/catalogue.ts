/**
 * NCERT textbooks the admin can import straight from ncert.nic.in. Each chapter PDF lives at
 * https://ncert.nic.in/textbook/pdf/<code><NN>.pdf (for example jesc101.pdf is Class 10 Science
 * chapter 1). Titles are copied from each book's contents page for the edition named here.
 *
 * Only the official NCERT site is used, and only chapters listed here are fetched.
 */
export const NCERT_PDF_BASE = "https://ncert.nic.in/textbook/pdf/";

export type NcertBook = {
  /** Stable key used by the import buttons. */
  key: string;
  grade: string;
  subject: string;
  textbook: string;
  edition: string;
  /** NCERT file code: book letters plus part number, e.g. "jesc1". */
  code: string;
  chapters: { number: number; title: string }[];
};

function numbered(titles: string[]) {
  return titles.map((title, i) => ({ number: i + 1, title }));
}

export const NCERT_BOOKS: NcertBook[] = [
  {
    key: "class-10-science",
    grade: "10",
    subject: "Science",
    textbook: "Science",
    edition: "2026-27",
    code: "jesc1",
    chapters: numbered([
      "Chemical Reactions and Equations",
      "Acids, Bases and Salts",
      "Metals and Non-metals",
      "Carbon and its Compounds",
      "Life Processes",
      "Control and Coordination",
      "How do Organisms Reproduce?",
      "Heredity",
      "Light – Reflection and Refraction",
      "The Human Eye and the Colourful World",
      "Electricity",
      "Magnetic Effects of Electric Current",
      "Our Environment",
    ]),
  },
  {
    key: "class-10-maths",
    grade: "10",
    subject: "Mathematics",
    textbook: "Mathematics",
    edition: "2026-27",
    code: "jemh1",
    chapters: numbered([
      "Real Numbers",
      "Polynomials",
      "Pair of Linear Equations in Two Variables",
      "Quadratic Equations",
      "Arithmetic Progressions",
      "Triangles",
      "Coordinate Geometry",
      "Introduction to Trigonometry",
      "Some Applications of Trigonometry",
      "Circles",
      "Areas Related to Circles",
      "Surface Areas and Volumes",
      "Statistics",
      "Probability",
    ]),
  },
];

export function ncertBook(key: string): NcertBook | undefined {
  return NCERT_BOOKS.find((b) => b.key === key);
}

export function ncertBooksForGrade(grade: string): NcertBook[] {
  return NCERT_BOOKS.filter((b) => b.grade === grade);
}

/** The catalogue book a subject was imported from, matched on class, subject and textbook. */
export function ncertBookForSubject(s: { grade: string; subject: string; textbook: string }): NcertBook | undefined {
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  return NCERT_BOOKS.find((b) => b.grade === s.grade && same(b.subject, s.subject) && same(b.textbook, s.textbook));
}

export function ncertChapterFileName(book: NcertBook, chapterNumber: number): string {
  return `${book.code}${String(chapterNumber).padStart(2, "0")}.pdf`;
}

export function ncertChapterUrl(book: NcertBook, chapterNumber: number): string {
  return NCERT_PDF_BASE + ncertChapterFileName(book, chapterNumber);
}

/** A response body is a PDF only if it starts with the "%PDF-" signature. */
export function looksLikePdf(bytes: Uint8Array): boolean {
  return bytes.length > 5 && String.fromCharCode(...bytes.subarray(0, 5)) === "%PDF-";
}
