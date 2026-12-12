import { describe, expect, it } from "vitest";
import {
  ChapterInput,
  ChapterPdfRecord,
  chapterPdfPath,
  pdfFileProblem,
  LessonPageInput,
  SectionInput,
  SubjectInput,
  chapterSlug,
  neighbourIndex,
  slugify,
  uniqueSlug,
} from "@/lib/admin/validation";

const uuid = "00000000-0000-4000-8000-000000000001";

describe("admin validation", () => {
  it("accepts a subject and fills defaults", () => {
    const s = SubjectInput.parse({ grade: "9", subject: " Science ", textbook: "Exploration", edition: "" });
    expect(s).toMatchObject({ grade: "9", board: "CBSE", subject: "Science", edition: null, version: "1" });
  });

  it("rejects an unknown class", () => {
    expect(SubjectInput.safeParse({ grade: "13", subject: "Maths", textbook: "X" }).success).toBe(false);
  });

  it("coerces chapter numbers from form strings", () => {
    expect(ChapterInput.parse({ curriculumVersionId: uuid, chapterNumber: "7", title: "Work" }).chapterNumber).toBe(7);
    expect(ChapterInput.safeParse({ curriculumVersionId: uuid, chapterNumber: "1.5", title: "Work" }).success).toBe(false);
  });

  it("treats empty book pages as unset and checks their order", () => {
    const ok = SectionInput.parse({ chapterId: uuid, code: "7.1", title: "Work", pageStart: "", pageEnd: "" });
    expect(ok.pageStart).toBeNull();
    const bad = SectionInput.safeParse({ chapterId: uuid, code: "7.1", title: "Work", pageStart: "120", pageEnd: "116" });
    expect(bad.success).toBe(false);
  });

  it("defaults new lesson pages to draft and blanks optional fields", () => {
    const p = LessonPageInput.parse({ sectionId: uuid, title: "Kinetic energy", teachingText: "Moving things…", formula: "" });
    expect(p.status).toBe("draft");
    expect(p.formula).toBeNull();
  });
});

describe("slugs", () => {
  it("makes URL-safe slugs", () => {
    expect(slugify("Work, Energy & Simple Machines")).toBe("work-energy-and-simple-machines");
    expect(chapterSlug("10", "Maths", "Real Numbers")).toBe("g10-maths-real-numbers");
  });

  it("adds a suffix when a slug is taken", () => {
    expect(uniqueSlug("a", [])).toBe("a");
    expect(uniqueSlug("a", ["a", "a-2"])).toBe("a-3");
  });
});

describe("neighbourIndex", () => {
  it("finds the item to swap with, or -1 at the ends", () => {
    expect(neighbourIndex(3, 1, "up")).toBe(0);
    expect(neighbourIndex(3, 1, "down")).toBe(2);
    expect(neighbourIndex(3, 0, "up")).toBe(-1);
    expect(neighbourIndex(3, 2, "down")).toBe(-1);
    expect(neighbourIndex(3, -1, "down")).toBe(-1);
  });
});

describe("chapter PDFs", () => {
  const chapterId = "00000000-0000-4000-8000-000000000007";
  it("accepts PDFs up to 50 MB only", () => {
    expect(pdfFileProblem({ name: "iesc107.pdf", type: "application/pdf", size: 3_000_000 })).toBeNull();
    expect(pdfFileProblem({ name: "notes.docx", type: "application/msword", size: 10 })).toMatch(/PDF/);
    expect(pdfFileProblem({ name: "book.pdf", type: "application/pdf", size: 60 * 1024 * 1024 })).toMatch(/50 MB/);
  });

  it("builds a storage path inside the chapter's folder", () => {
    expect(chapterPdfPath(chapterId, "Chapter 7 (NCERT).PDF", 123)).toBe(`chapters/${chapterId}/123-chapter-7-ncert.pdf`);
  });

  it("rejects a recorded path outside the chapter's folder", () => {
    const ok = { chapterId, path: chapterPdfPath(chapterId, "a.pdf", 1), fileName: "a.pdf", size: "10" };
    expect(ChapterPdfRecord.safeParse(ok).success).toBe(true);
    const other = { ...ok, path: "chapters/00000000-0000-4000-8000-000000000008/1-a.pdf" };
    expect(ChapterPdfRecord.safeParse(other).success).toBe(false);
    expect(ChapterPdfRecord.safeParse({ ...ok, path: `chapters/${chapterId}/../x.pdf` }).success).toBe(false);
  });
});

describe("chapter number from a PDF file name", () => {
  it("reads NCERT chapter files and plain names", async () => {
    const { chapterNumberFromFileName } = await import("@/lib/admin/validation");
    expect(chapterNumberFromFileName("iesc107.pdf")).toBe(7);
    expect(chapterNumberFromFileName("iesc113.PDF")).toBe(13);
    expect(chapterNumberFromFileName("Chapter 12.pdf")).toBe(12);
    expect(chapterNumberFromFileName("ch-3.pdf")).toBe(3);
    expect(chapterNumberFromFileName("iesc1ps.pdf")).toBeNull();
    expect(chapterNumberFromFileName("iesc100.pdf")).toBeNull();
    // NCERT appendices and answers are not chapters 1 and 2.
    expect(chapterNumberFromFileName("jemh1a1.pdf")).toBeNull();
    expect(chapterNumberFromFileName("jemh1a2.pdf")).toBeNull();
    expect(chapterNumberFromFileName("jemh1an.pdf")).toBeNull();
    expect(chapterNumberFromFileName("jemh101.pdf")).toBe(1);
  });

  it("shifts later NCERT book parts to the chapter the admin names", async () => {
    const { ncertBookPart, planChapterNumbers } = await import("@/lib/admin/validation");
    expect(ncertBookPart("iemh201.pdf")).toBe(2);
    expect(ncertBookPart("iemh108.pdf")).toBe(1);
    expect(ncertBookPart("iemh2ps.pdf")).toBeNull();
    expect(ncertBookPart("Chapter 12.pdf")).toBeNull();
    expect(planChapterNumbers(["iemh201.pdf", "iemh206.pdf", "iemh2ps.pdf"], 9)).toEqual([9, 14, null]);
    expect(planChapterNumbers(["iemh108.pdf", "iemh201.pdf"], 9)).toEqual([8, 9]);
    expect(planChapterNumbers(["iemh201.pdf"], null)).toEqual([1]);
  });
});

describe("ncertSubjectMismatch", () => {
  it("refuses a Maths book file on a Science subject and the other way round", async () => {
    const { ncertSubjectMismatch } = await import("@/lib/admin/validation");
    expect(ncertSubjectMismatch("jemh101.pdf", "Science")).toMatch(/Maths file/);
    expect(ncertSubjectMismatch("iesc107.pdf", "Mathematics")).toMatch(/Science file/);
    expect(ncertSubjectMismatch("jesc101.pdf", "Science")).toBeNull();
    expect(ncertSubjectMismatch("iemh201.pdf", "Maths")).toBeNull();
    expect(ncertSubjectMismatch("Chapter 3.pdf", "Science")).toBeNull();
    expect(ncertSubjectMismatch("jemh101.pdf", "English")).toBeNull();
  });
});
