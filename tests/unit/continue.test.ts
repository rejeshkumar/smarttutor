import { describe, expect, it } from "vitest";
import { pickContinue, type ContinueChapter } from "@/lib/progress/continue";

const chapter = (id: string, number: number, subjectId = "sci", pageIds: string[][] = [["a", "b"], ["c"]]): ContinueChapter => ({
  id,
  slug: `ch-${id}`,
  number,
  title: `Chapter ${number}`,
  subjectId,
  subject: subjectId === "sci" ? "Science" : "Mathematics",
  sections: pageIds.map((ids, i) => ({
    id: `${id}-s${i + 1}`,
    code: `${number}.${i + 1}`,
    title: `Section ${number}.${i + 1}`,
    pages: ids.map((p) => ({ id: `${id}-${p}` })),
  })),
});

const seen = (chapterId: string, page: string, at: string, done = false) => ({
  chapterId,
  lessonPageId: `${chapterId}-${page}`,
  completionStatus: (done ? "completed" : "in_progress") as "completed" | "in_progress",
  lastSeenAt: at,
});

describe("pickContinue", () => {
  const chapters = [chapter("x", 1), chapter("y", 2), chapter("m", 1, "math")];

  it("starts the first chapter when nothing has been opened", () => {
    const t = pickContinue(chapters, [])!;
    expect(t.started).toBe(false);
    expect(t.chapter.slug).toBe("ch-x");
    expect(t).toMatchObject({ sectionCode: "1.1", pageNumber: 1, pageCount: 3, pagesLeftInSection: 1, pct: 0 });
  });

  it("follows the most recently seen chapter, at its resume page", () => {
    const t = pickContinue(chapters, [
      seen("x", "a", "2026-12-01T10:00:00Z", true),
      seen("m", "a", "2026-12-02T10:00:00Z", true),
    ])!;
    expect(t.chapter.slug).toBe("ch-m");
    expect(t.started).toBe(true);
    expect(t).toMatchObject({ sectionCode: "1.1", pageNumber: 2, pagesLeftInSection: 0, pct: 33 });
  });

  it("moves on to the next unfinished chapter of the same subject once a chapter is done", () => {
    const t = pickContinue(chapters, [
      seen("x", "a", "2026-12-01T10:00:00Z", true),
      seen("x", "b", "2026-12-01T10:05:00Z", true),
      seen("x", "c", "2026-12-01T10:10:00Z", true),
    ])!;
    expect(t.chapter.slug).toBe("ch-y");
    expect(t.started).toBe(false);
  });

  it("returns null when every chapter of that subject is finished", () => {
    const one = [chapter("x", 1, "sci", [["a"]])];
    expect(pickContinue(one, [seen("x", "a", "2026-12-01T10:00:00Z", true)])).toBeNull();
  });

  it("skips chapters without published pages", () => {
    const t = pickContinue([chapter("e", 1, "sci", []), chapter("x", 2)], [])!;
    expect(t.chapter.slug).toBe("ch-x");
  });
});
