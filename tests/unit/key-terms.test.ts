import { describe, expect, it, vi } from "vitest";
import {
  chapterKeyTerms,
  highlightKeyTerms,
  keyTermsFromText,
  keyTermsToText,
  lockedSections,
  parseKeyTerms,
} from "@/lib/lesson/key-terms";

vi.mock("server-only", () => ({}));

const t = (term: string, meaning = "m") => ({ term, meaning });

describe("key words", () => {
  it("parses stored key words, dropping bad and repeated ones", () => {
    expect(parseKeyTerms(null)).toEqual([]);
    expect(parseKeyTerms([t("Force"), { term: "" }, t("force"), "x", t("Work")])).toEqual([t("Force"), t("Work")]);
  });

  it("round-trips the admin's word: meaning lines", () => {
    const text = keyTermsToText([t("boiling point", "When a liquid boils."), t("ratio", "a: b comparison")]);
    expect(keyTermsFromText(text)).toEqual({ terms: [t("boiling point", "When a liquid boils."), t("ratio", "a: b comparison")] });
    expect(keyTermsFromText("\n  \n")).toEqual({ terms: [] });
    expect(keyTermsFromText("no meaning here")).toHaveProperty("error");
  });

  it("highlights each word once, where it first appears, preferring longer terms", () => {
    const parts = highlightKeyTerms(
      ["We separate them by distillation.", "Use fractional distillation when boiling points are close. Distillation again."],
      [t("distillation"), t("fractional distillation"), t("boiling point")],
    );
    expect(parts[0]).toEqual(["We separate them by ", { text: "distillation", term: t("distillation") }, "."]);
    expect(parts[1]).toEqual([
      "Use ",
      { text: "fractional distillation", term: t("fractional distillation") },
      " when boiling points are close. Distillation again.",
    ]);
  });

  it("matches whole words only, ignoring case", () => {
    const [parts] = highlightKeyTerms(["Energetic people use Energy."], [t("energy")]);
    expect(parts).toEqual(["Energetic people use ", { text: "Energy", term: t("energy") }, "."]);
  });

  it("lists a chapter's key words A to Z, each once", () => {
    expect(chapterKeyTerms([{ keyTerms: [t("work"), t("Force")] }, { keyTerms: [t("Work")] }]).map((k) => k.term)).toEqual([
      "Force",
      "work",
    ]);
  });
});

describe("section locks", () => {
  const ids = ["s1", "s2", "s3", "s4"];
  it("locks every section after an unpassed quick check", () => {
    const quiz = new Map([
      ["s1", { sectionId: "s1", questionCount: 3, passed: true }],
      ["s2", { sectionId: "s2", questionCount: 3, passed: false }],
    ]);
    expect([...lockedSections(ids, quiz, new Set())]).toEqual(["s3", "s4"]);
  });
  it("ignores sections without questions and keeps started sections open", () => {
    const quiz = new Map([
      ["s1", { sectionId: "s1", questionCount: 0, passed: false }],
      ["s2", { sectionId: "s2", questionCount: 3, passed: false }],
    ]);
    expect([...lockedSections(ids, quiz, new Set(["s3"]))]).toEqual(["s4"]);
  });
});
