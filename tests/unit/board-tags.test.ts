import { describe, expect, it } from "vitest";
import { boardPageFor, pageTag, quickCheckTag } from "@/lib/board/tags";

const pages = [
  { id: "p1", title: "How plants make food", text: "Photosynthesis uses chlorophyll, sunlight, carbon dioxide and water to make glucose." },
  { id: "p2", title: "Stomata and gas exchange", text: "Stomata are tiny pores in the leaf. Guard cells open and close the stomata for gaseous exchange." },
  { id: "p3", title: "Heterotrophic nutrition", text: "Animals take in food made by others." },
];

describe("boardPageFor", () => {
  it("picks the page the question tests", () => {
    expect(boardPageFor("Which structure in a leaf is mainly responsible for gaseous exchange? (A) Xylem (B) Stomata", pages)).toBe("p2");
    expect(boardPageFor("Write the equation of photosynthesis. Name the pigment that absorbs sunlight to make food.", pages)).toBe("p1");
  });
  it("tags no page when nothing clearly fits", () => {
    expect(boardPageFor("State Ohm's law.", pages)).toBeNull();
    expect(boardPageFor("Which structure?", [])).toBeNull();
  });
});

const asked = (year: number, setCode: string, questionNumber: string) => ({ year, exam: "main", setCode, questionNumber });

describe("pageTag", () => {
  it("names the newest year, question, marks and other sets", () => {
    expect(
      pageTag([{ question: { id: "a", marks: 1 }, asked: [asked(2026, "31/1/1", "1"), asked(2026, "31/2/1", "4"), asked(2025, "31/3/1", "2"), asked(2026, "31/4/1", "7")] }]),
    ).toEqual({ label: "Asked in 2026 paper", detail: "Q1 · 1 mark · Also in 3 sets" });
    expect(pageTag([{ question: { id: "a", marks: 3 }, asked: [asked(2025, "31/1/1", "28")] }])).toEqual({
      label: "Asked in 2025 paper",
      detail: "Q28 · 3 marks",
    });
  });
  it("counts several questions on one page", () => {
    expect(
      pageTag([
        { question: { id: "a", marks: 1 }, asked: [asked(2026, "31/1/1", "1")] },
        { question: { id: "b", marks: 2 }, asked: [asked(2025, "31/1/1", "21")] },
      ]),
    ).toEqual({ label: "2 past-paper questions", detail: "Asked in 2026 and 2025" });
    expect(pageTag([])).toBeNull();
  });
});

describe("quickCheckTag", () => {
  it("shows only when there are past-paper questions", () => {
    expect(quickCheckTag(2)).toBe("2 from past papers");
    expect(quickCheckTag(0)).toBeNull();
  });
});
