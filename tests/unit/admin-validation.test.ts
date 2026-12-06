import { describe, expect, it } from "vitest";
import {
  ChapterInput,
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
