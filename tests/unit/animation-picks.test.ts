import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const chapter = {
  board: "CBSE",
  grade: "9",
  subject: "Science",
  textbook: "Exploration",
  chapterNumber: 5,
  chapterTitle: "Mixtures",
};
const pages = [
  { id: "a", title: "Filtration", teachingText: "Filter paper stops sand." },
  { id: "b", title: "Kinds of mixtures", teachingText: "Some mixtures are uniform." },
  { id: "c", title: "Rockets", teachingText: "Not in this chapter." },
];

describe("picking animations", () => {
  it("keeps known animations, drops unknown ones and nulls, and sends no PDF", async () => {
    const { pickAnimations, animationPickInstructions } = await import("@/lib/ai/draft");
    const generateJson = vi.fn().mockResolvedValue({
      pages: [
        { page_number: 1, animation: "filtration" },
        { page_number: 2, animation: null },
        { page_number: 3, animation: "rocket-launch" },
        { page_number: 9, animation: "evaporation" },
      ],
    });
    const picks = await pickAnimations({ label: "Test", configured: () => true, generateJson }, chapter, pages);
    expect([...picks]).toEqual([["a", "filtration"]]);
    expect(generateJson.mock.calls[0][0].pdf).toBeUndefined();
    const text = animationPickInstructions(chapter, pages);
    expect(text).toContain('"tyndall-effect"');
    expect(text).toContain("Page 3: Rockets");
  });

  it("rejects a malformed answer with an admin-safe message", async () => {
    const { pickAnimations } = await import("@/lib/ai/draft");
    const generateJson = vi.fn().mockResolvedValue({ nope: true });
    await expect(pickAnimations({ label: "Test", configured: () => true, generateJson }, chapter, pages)).rejects.toThrow(
      "Test's answer was incomplete",
    );
  });
});
