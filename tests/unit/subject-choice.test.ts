import { describe, expect, it } from "vitest";
import { pickSubject } from "@/lib/curriculum/subject-choice";

const maths = { id: "m", subject: "Mathematics", lastActivity: null };
const science = { id: "s", subject: "Science", lastActivity: "2026-12-07T10:00:00Z" };

describe("pickSubject", () => {
  it("returns null with no subjects", () => {
    expect(pickSubject([], "Science")).toBeNull();
  });
  it("uses the remembered subject by name, case-insensitively", () => {
    expect(pickSubject([maths, science], "mathematics")).toBe("m");
  });
  it("falls back to the most recent activity when the remembered one is gone", () => {
    expect(pickSubject([maths, science], "History")).toBe("s");
  });
  it("picks the most recent of several", () => {
    const m2 = { ...maths, lastActivity: "2026-12-08T09:00:00Z" };
    expect(pickSubject([m2, science], undefined)).toBe("m");
  });
  it("defaults to the first subject when nothing has been studied", () => {
    expect(pickSubject([maths, { ...science, lastActivity: null }], undefined)).toBe("m");
  });
});
