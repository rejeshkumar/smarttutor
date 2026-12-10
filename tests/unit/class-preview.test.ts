import { describe, expect, it } from "vitest";
import { parsePreview } from "@/lib/curriculum/preview-choice";

describe("parsePreview", () => {
  it("accepts a known grade and the drafts flag", () => {
    expect(parsePreview("10", "1")).toEqual({ grade: "10", drafts: true });
  });
  it("ignores unknown grades and anything but 1 for drafts", () => {
    expect(parsePreview("13", "yes")).toEqual({ grade: null, drafts: false });
    expect(parsePreview(undefined, undefined)).toEqual({ grade: null, drafts: false });
    expect(parsePreview("", "0")).toEqual({ grade: null, drafts: false });
  });
});
