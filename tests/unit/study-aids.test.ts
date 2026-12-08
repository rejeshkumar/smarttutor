import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const chapter = { board: "CBSE", grade: "9", subject: "Science", textbook: "Exploration", chapterNumber: 5, chapterTitle: "Mixtures" };

describe("AI key words", () => {
  it("keeps only words that are on the page, at most 5, and sends no PDF", async () => {
    const { findKeyTerms } = await import("@/lib/ai/draft");
    const pages = [{ id: "a", title: "Distillation", teachingText: "Heat it. The vapour goes to the condenser and cools." }];
    const generateJson = vi.fn().mockResolvedValue({
      pages: [
        {
          page_number: 1,
          key_terms: [
            { term: "condenser", meaning: "Cools vapour back into liquid." },
            { term: "centrifuge", meaning: "Not on this page." },
            { term: "vapour", meaning: "A gas from a liquid." },
          ],
        },
        { page_number: 7, key_terms: [{ term: "x", meaning: "y" }] },
      ],
    });
    const found = await findKeyTerms({ label: "Test", configured: () => true, generateJson }, chapter, pages);
    expect(found.get("a")?.map((k) => k.term)).toEqual(["condenser", "vapour"]);
    expect(found.size).toBe(1);
    expect(generateJson.mock.calls[0][0].pdf).toBeUndefined();
  });
});

describe("AI quick-check questions", () => {
  it("assigns questions to sections by number, tidies them up and never writes more than asked", async () => {
    const { draftSectionQuestions, sectionQuestionsInstructions } = await import("@/lib/ai/draft");
    const sections = [
      { id: "s1", code: "5.1", title: "Mixtures", pages: [{ title: "P", teachingText: "T" }], existingPrompts: ["Old?"], needed: 1 },
      { id: "s2", code: "5.2", title: "Separating", pages: [{ title: "P", teachingText: "T" }], existingPrompts: [], needed: 2 },
    ];
    const q = (prompt: string, extra: Record<string, unknown> = {}) => ({
      prompt,
      options: ["a", "b", "c", "d"],
      correct_option: 0,
      explanation: "because",
      difficulty: "easy",
      ...extra,
    });
    const generateJson = vi.fn().mockResolvedValue({
      sections: [
        { section_number: 1, questions: [q("A?"), q("Extra?")] },
        {
          section_number: 2,
          questions: [q("Bad?", { correct_option: 7 }), q("B?", { difficulty: "Easy", explanation: undefined }), q("C?", { correct_option: "2" })],
        },
        { section_number: 9, questions: [q("Unknown?")] },
      ],
    });
    const out = await draftSectionQuestions({ label: "Test", configured: () => true, generateJson }, chapter, sections);
    expect(out.map((x) => [x.section_id, x.prompt, x.correct_option, x.difficulty])).toEqual([
      ["s1", "A?", 0, "easy"],
      ["s2", "B?", 0, "easy"],
      ["s2", "C?", 2, "easy"],
    ]);
    const text = sectionQuestionsInstructions(chapter, sections);
    expect(text).toContain("Section 2 (5.2 Separating): write 2 new questions");
    expect(text).toContain("- Old?");
  });
});
