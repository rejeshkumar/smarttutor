import { describe, expect, it, vi } from "vitest";
import reply from "./fixtures/maths-practice-reply.json";
import { parseProblem, problemFromText, problemPlainText, problemToText } from "@/lib/lesson/practice";

const worked = {
  label: "Board-style, 3 marks",
  problem: "Solve 2x² + x − 6 = 0",
  steps: [
    { label: "Multiply a × c", work: "2 × (−6) = −12", why: "The split numbers multiply to ac." },
    { label: "Factorise", work: "2x(x + 2) − 3(x + 2) = 0\n(x + 2)(2x − 3) = 0", why: null },
  ],
  answer: "x = −2 or x = 3/2",
  tip: "Write the split line.",
};

describe("parseProblem", () => {
  it("keeps a worked example with steps", () => {
    const p = parseProblem("worked_example", worked);
    expect(p?.steps).toHaveLength(2);
    expect(p?.steps[1].why).toBeNull();
    expect(p?.options).toEqual([]);
  });

  it("refuses a worked example without steps, and teaching pages", () => {
    expect(parseProblem("worked_example", { problem: "Solve x = 1", steps: [] })).toBeNull();
    expect(parseProblem("teaching", worked)).toBeNull();
    expect(parseProblem("worked_example", null)).toBeNull();
  });

  it("drops a choice that hasn't exactly one right option", () => {
    const p = parseProblem("your_turn", {
      problem: "Solve 3x² − 10x + 8 = 0",
      ask: "Which two numbers?",
      options: [
        { text: "4 and 6", correct: true },
        { text: "−4 and −6", correct: true },
      ],
      answer: "x = 2 or 4/3",
    });
    expect(p?.options).toEqual([]);
    expect(p?.ask).toBeNull();
  });

  it("reads practice levels loosely", () => {
    const p = parseProblem("practice", {
      items: [
        { level: "Board-style", question: "Q1", answer: "A1" },
        { level: "hard", question: "Q2", answer: "A2" },
        { level: "medium", question: "Q3", answer: "A3" },
        { level: "?", question: "Q4", answer: "A4" },
        { question: "", answer: "dropped" },
      ],
    });
    expect(p?.items.map((i) => i.level)).toEqual(["board", "board", "medium", "easy"]);
  });

  it("needs both workings for a mistake", () => {
    expect(parseProblem("mistake", { problem: "x² − 5x = −6", wrong: "x = −6" })).toBeNull();
    expect(parseProblem("mistake", { problem: "x² − 5x = −6", wrong: "x = −6", right: "x = 2 or 3" })?.right).toBe("x = 2 or 3");
  });
});

describe("problem text form", () => {
  it("round-trips a worked example", () => {
    const p = parseProblem("worked_example", worked)!;
    const text = problemToText("worked_example", p);
    expect(text).toContain("Work: 2x(x + 2) − 3(x + 2) = 0\n(x + 2)(2x − 3) = 0");
    expect(parseProblem("worked_example", problemFromText(text))).toEqual(p);
  });

  it("round-trips a your-turn problem with options and hints", () => {
    const p = parseProblem("your_turn", {
      problem: "Solve 3x² − 10x + 8 = 0",
      ask: "Which two numbers split −10x?",
      options: [
        { text: "4 and 6", correct: false, feedback: "The sum is +10." },
        { text: "−4 and −6", correct: true, feedback: null },
      ],
      hints: ["ac = 24", "Both negative"],
      steps: [{ label: "Split", work: "3x² − 4x − 6x + 8 = 0", why: "Same as −10x." }],
      answer: "x = 2 or x = 4/3",
    })!;
    expect(parseProblem("your_turn", problemFromText(problemToText("your_turn", p)))).toEqual(p);
  });

  it("round-trips a practice set, answers going to each problem", () => {
    const p = parseProblem("practice", {
      items: [
        { level: "easy", question: "Solve x² + 5x + 6 = 0", working: "(x + 2)(x + 3) = 0", answer: "x = −2 or −3" },
        { level: "board", question: "Two consecutive integers multiply to 272.", working: null, answer: "16 and 17" },
      ],
    })!;
    const back = parseProblem("practice", problemFromText(problemToText("practice", p)));
    expect(back).toEqual(p);
    expect(back?.answer).toBeNull();
  });

  it("lets keys be typed in any case and lines continue a value", () => {
    const raw = "problem: A garden\nis 3 m longer than wide\nSTEP: Let x be the breadth\nwork: x(x + 3) = 108";
    const p = parseProblem("worked_example", problemFromText(raw));
    expect(p?.problem).toBe("A garden\nis 3 m longer than wide");
    expect(p?.steps[0]).toEqual({ label: "Let x be the breadth", work: "x(x + 3) = 108", why: null });
    expect(problemPlainText(p)).toContain("x(x + 3) = 108");
  });
});

vi.mock("server-only", () => ({}));

describe("AI maths practice reply", () => {
  const sections = [
    { id: "s43", code: "4.3", title: "Factorisation", pages: [{ title: "Splitting", teachingText: "..." }] },
    { id: "s41", code: "4.1", title: "Introduction", pages: [{ title: "History", teachingText: "..." }] },
  ];

  it("keeps the five pages of a section and nothing for a section with nothing to solve", async () => {
    const { readPracticeReply } = await import("@/lib/ai/maths-practice");
    const pages = readPracticeReply(reply, sections);
    expect(pages.map((p) => p.kind)).toEqual(["worked_example", "worked_example", "your_turn", "mistake", "practice"]);
    expect(pages.every((p) => p.sectionId === "s43")).toBe(true);
    expect(pages[2].problem.options.filter((o) => o.correct)).toHaveLength(1);
    expect(pages[4].problem.items.map((i) => i.level)).toEqual(["easy", "medium", "board"]);
  });

  it("drops a page that can't be shown and a section number that isn't in the list", async () => {
    const { readPracticeReply } = await import("@/lib/ai/maths-practice");
    const pages = readPracticeReply(
      {
        sections: [
          { section_number: 1, pages: [{ kind: "worked_example", title: "No steps", intro: "", problem: "Solve x = 1", steps: [] }] },
          { section_number: 9, pages: reply.sections[0].pages },
        ],
      },
      sections,
    );
    expect(pages).toEqual([]);
  });

  it("asks for symbols, not maths in words", async () => {
    const { practiceInstructions } = await import("@/lib/ai/maths-practice");
    const text = practiceInstructions(
      { board: "CBSE", grade: "10", subject: "Mathematics", textbook: "Mathematics", chapterNumber: 4, chapterTitle: "Quadratic Equations" },
      sections,
    );
    expect(text).toContain("never in words");
    expect(text).toContain("Section 1: 4.3 Factorisation");
  });
});
