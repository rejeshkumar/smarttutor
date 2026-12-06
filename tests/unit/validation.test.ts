import { describe, expect, it } from "vitest";
import { ProgressInput, StudentInput } from "@/lib/validation/progress";

const id = "00000000-0000-4000-8000-000000000071";

describe("ProgressInput", () => {
  it("applies defaults", () => {
    expect(ProgressInput.parse({ studentId: id, lessonPageId: id })).toEqual({
      studentId: id,
      lessonPageId: id,
      completionStatus: "in_progress",
      lastPosition: {},
    });
  });
  it("rejects non-uuid ids", () => {
    expect(ProgressInput.safeParse({ studentId: "1", lessonPageId: id }).success).toBe(false);
  });
  it("rejects unknown position fields", () => {
    expect(
      ProgressInput.safeParse({ studentId: id, lessonPageId: id, lastPosition: { evil: 1 } }).success,
    ).toBe(false);
  });
  it("rejects out-of-range scroll", () => {
    expect(
      ProgressInput.safeParse({ studentId: id, lessonPageId: id, lastPosition: { scrollRatio: 2 } }).success,
    ).toBe(false);
  });
});

describe("StudentInput", () => {
  it("trims names and checks grade", () => {
    expect(StudentInput.parse({ displayName: "  Asha ", gradeLevel: "9" })).toEqual({
      displayName: "Asha",
      gradeLevel: "9",
    });
    expect(StudentInput.safeParse({ displayName: "", gradeLevel: "9" }).success).toBe(false);
    expect(StudentInput.safeParse({ displayName: "A", gradeLevel: "13" }).success).toBe(false);
  });
});
