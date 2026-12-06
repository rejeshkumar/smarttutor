import { describe, expect, it } from "vitest";
import { completionRatio, pickResumePage, type LessonPageRef } from "@/lib/progress/resume";

const pages: LessonPageRef[] = [
  { id: "p3", sectionId: "s2", order: 3 },
  { id: "p1", sectionId: "s1", order: 1 },
  { id: "p2", sectionId: "s1", order: 2 },
];

describe("pickResumePage", () => {
  it("starts at the first page with no progress", () => {
    expect(pickResumePage(pages, [])).toBe("p1");
  });
  it("returns null for an empty chapter", () => {
    expect(pickResumePage([], [])).toBeNull();
  });
  it("resumes the most recently seen in-progress page", () => {
    expect(
      pickResumePage(pages, [
        { lessonPageId: "p1", completionStatus: "completed", lastSeenAt: "2026-12-01T10:00:00Z" },
        { lessonPageId: "p2", completionStatus: "in_progress", lastSeenAt: "2026-12-02T10:00:00Z" },
      ]),
    ).toBe("p2");
  });
  it("moves past a page that was completed last", () => {
    expect(
      pickResumePage(pages, [
        { lessonPageId: "p2", completionStatus: "completed", lastSeenAt: "2026-12-02T10:00:00Z" },
      ]),
    ).toBe("p3");
  });
  it("stays on the final page when the chapter is finished", () => {
    expect(
      pickResumePage(pages, [
        { lessonPageId: "p3", completionStatus: "completed", lastSeenAt: "2026-12-02T10:00:00Z" },
      ]),
    ).toBe("p3");
  });
  it("ignores progress for pages no longer in the chapter", () => {
    expect(
      pickResumePage(pages, [
        { lessonPageId: "retired", completionStatus: "in_progress", lastSeenAt: "2026-12-09T10:00:00Z" },
        { lessonPageId: "p2", completionStatus: "in_progress", lastSeenAt: "2026-12-02T10:00:00Z" },
      ]),
    ).toBe("p2");
  });
});

describe("completionRatio", () => {
  it("counts completed pages", () => {
    expect(
      completionRatio(pages, [
        { lessonPageId: "p1", completionStatus: "completed", lastSeenAt: "2026-12-01T10:00:00Z" },
        { lessonPageId: "p2", completionStatus: "in_progress", lastSeenAt: "2026-12-01T10:00:00Z" },
      ]),
    ).toBeCloseTo(1 / 3);
  });
});
