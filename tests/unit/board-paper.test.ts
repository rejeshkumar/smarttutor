import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { paperRules, parseCaseReply, parseMcqReply, parseWrittenReply, type PaperContext } from "@/lib/ai/board-paper";
import { markingInstructions } from "@/lib/ai/exam";
import {
  ASSERTION_REASON_OPTIONS,
  PAPER_SIZES,
  blueprintFor,
  blueprintMarks,
  chapterWeight,
  chaptersLabel,
  generalInstructions,
  planSlots,
  type Slot,
} from "@/lib/papers/blueprint";
import { answeredOr, groupBySection, itemLabel, parseKey, parsePaper, paperMarks } from "@/lib/papers/paper";

const CLASS_10 = [
  "Real Numbers",
  "Polynomials",
  "Pair of Linear Equations in Two Variables",
  "Quadratic Equations",
  "Arithmetic Progressions",
  "Triangles",
  "Coordinate Geometry",
  "Introduction to Trigonometry",
  "Some Applications of Trigonometry",
  "Circles",
  "Areas Related to Circles",
  "Surface Areas and Volumes",
  "Statistics",
  "Probability",
].map((title, i) => ({ id: `c${i + 1}`, number: i + 1, title }));

const ctx: PaperContext = {
  board: "CBSE",
  grade: "10",
  subject: "Mathematics",
  textbook: "Mathematics",
  level: "standard",
  style: "maths",
  chapters: CLASS_10.map((c) => ({ ...c, sections: [] })),
};

describe("blueprint", () => {
  it("80 marks is the 2026 board paper: 20 MCQ, 5×2, 6×3, 4×5, 3 case studies, 3 hours", () => {
    const b = blueprintFor(80);
    expect(b.minutes).toBe(180);
    expect(b.sections.map((s) => [s.id, s.count, s.marks])).toEqual([
      ["A", 20, 1],
      ["B", 5, 2],
      ["C", 6, 3],
      ["D", 4, 5],
      ["E", 3, 4],
    ]);
    expect(b.sections[0].assertionReason).toBe(2);
    expect(b.sections.map((s) => s.choices)).toEqual([0, 2, 2, 2, 3]);
  });
  it("every size adds up to its marks and keeps all five sections", () => {
    for (const size of PAPER_SIZES) {
      const b = blueprintFor(size);
      expect(blueprintMarks(b)).toBe(size);
      expect(b.sections.map((s) => s.id)).toEqual(["A", "B", "C", "D", "E"]);
    }
  });
  it("prints the general instructions", () => {
    const lines = generalInstructions(blueprintFor(80));
    expect(lines[0]).toBe("This question paper has 38 questions. All questions are compulsory.");
    expect(lines.join(" ")).toContain("last 2 are Assertion-Reason");
  });
});

describe("chapter weights", () => {
  it("follows the CBSE unit marks for Class 10 and adds up to 80 over the whole book", () => {
    expect(chapterWeight("10", "Areas Related to Circles")).toBe(4);
    expect(chapterWeight("10", "Circles")).toBe(7);
    expect(chapterWeight("10", "Some Applications of Trigonometry")).toBe(4);
    expect(chapterWeight("10", "Introduction to Trigonometry")).toBe(8);
    expect(CLASS_10.reduce((n, c) => n + chapterWeight("10", c.title), 0)).toBe(80);
  });
  it("gives an unknown chapter an average share", () => {
    expect(chapterWeight("9", "Something New")).toBe(5.5);
  });
});

describe("planSlots", () => {
  it("numbers questions 1 to 38 across sections, with OR choices and Assertion-Reason last in A", () => {
    const slots = planSlots(blueprintFor(80), CLASS_10, "10");
    expect(slots).toHaveLength(38);
    expect(slots.map((s) => s.number)).toEqual(Array.from({ length: 38 }, (_, i) => i + 1));
    expect(slots.filter((s) => s.kind === "assertion_reason").map((s) => s.number)).toEqual([19, 20]);
    expect(slots.filter((s) => s.choice).map((s) => s.number)).toEqual([24, 25, 30, 31, 34, 35, 36, 37, 38]);
  });
  it("puts every question on the one chapter picked", () => {
    const slots = planSlots(blueprintFor(25), [CLASS_10[3]], "10");
    expect(new Set(slots.map((s) => s.chapterId))).toEqual(new Set(["c4"]));
  });
  it("shares marks between chapters by weight and gives each chapter a question", () => {
    const picked = [CLASS_10[0], CLASS_10[3], CLASS_10[5]]; // Real numbers 6, Quadratic 5, Triangles 8
    const slots = planSlots(blueprintFor(50), picked, "10");
    const marks = (id: string) => slots.filter((s) => s.chapterId === id).reduce((n, s) => n + s.marks, 0);
    expect(marks("c1") + marks("c4") + marks("c6")).toBe(50);
    for (const c of picked) expect(marks(c.id)).toBeGreaterThan(8);
    expect(marks("c6")).toBeGreaterThan(marks("c4"));
  });
  it("covers every chapter of the book in a full paper", () => {
    const slots = planSlots(blueprintFor(80), CLASS_10, "10");
    expect(new Set(slots.map((s) => s.chapterId)).size).toBe(14);
  });
});

const slot = (over: Partial<Slot>): Slot => ({ number: 1, section: "A", marks: 1, kind: "mcq", choice: false, chapterId: "c4", ...over });

describe("parsing the AI's paper", () => {
  it("keeps good MCQs and drops ones with the wrong option count; Assertion-Reason gets the board's options", () => {
    const slots = [slot({ number: 1 }), slot({ number: 2 }), slot({ number: 3, kind: "assertion_reason" })];
    const built = parseMcqReply(
      {
        questions: [
          { number: 1, prompt: "The roots of x² − 5x + 6 = 0 are", working: "", options: ["2, 3", "−2, −3", "1, 6", "−1, −6"], correct_option: 0, explanation: "(x−2)(x−3)" },
          { number: 2, prompt: "Pick one", working: "", options: ["a", "b"], correct_option: 0, explanation: "" },
          { number: 3, prompt: "Assertion (A): ... Reason (R): ...", working: "", options: [], correct_option: 3, explanation: "R is true" },
        ],
      },
      slots,
      ctx,
    );
    expect(built.items.map((i) => i.id)).toEqual(["q1", "q3"]);
    expect(built.items[1].options).toEqual([...ASSERTION_REASON_OPTIONS]);
    expect(built.items[0].chapter).toBe(4);
    expect(built.key.q1).toEqual({ correct_option: 0, explanation: "(x−2)(x−3)" });
  });
  it("needs an OR question where the slot has a choice, and fits marking points to the marks", () => {
    const pts = [{ point: "Forms equation", marks: 2 }, { point: "Solves", marks: 2 }, { point: "Answer", marks: 1 }];
    const q = { prompt: "Solve the problem", model_answer: "x = 6", marking_points: pts };
    const slots = [slot({ number: 32, section: "D", marks: 5, kind: "written", choice: true }), slot({ number: 33, section: "D", marks: 5, kind: "written" })];
    const built = parseWrittenReply(
      {
        questions: [
          { number: 32, ...q, or_question: null },
          { number: 33, ...q, or_question: null },
        ],
      },
      slots,
      ctx,
    );
    expect(built.items.map((i) => i.id)).toEqual(["q33"]);
    const again = parseWrittenReply({ questions: [{ number: 32, ...q, or_question: { ...q, prompt: "The other one" } }] }, slots.slice(0, 1), ctx);
    expect(again.items[0].or_prompt).toBe("The other one");
    expect(again.key.q32).toMatchObject({ model_answer: "x = 6", or: { model_answer: "x = 6" } });
  });
  it("rejects a scheme far off the question's marks", () => {
    const built = parseWrittenReply(
      { questions: [{ number: 21, prompt: "Find x", model_answer: "x = 2", marking_points: [{ point: "a", marks: 5 }], or_question: null }] },
      [slot({ number: 21, section: "B", marks: 2, kind: "written" })],
      ctx,
    );
    expect(built.items).toHaveLength(0);
  });
  it("builds a case study as three parts of 1, 1 and 2 marks with an OR on part (iii)", () => {
    const part = (marks: number, or: boolean) => ({
      prompt: "Find it",
      model_answer: "It is 5",
      marking_points: [{ point: "Answer", marks }],
      or_question: or ? { prompt: "Or find this", model_answer: "7", marking_points: [{ point: "Answer", marks }] } : null,
    });
    const built = parseCaseReply(
      { cases: [{ number: 36, title: "Seats in a hall", stem: "Seats in rows form an AP: 20 in the first row ...", parts: [part(1, false), part(1, false), part(2, true)] }] },
      [slot({ number: 36, section: "E", marks: 4, kind: "case_study", choice: true })],
      ctx,
    );
    expect(built.items.map((i) => [i.id, i.marks, i.or_prompt !== null])).toEqual([
      ["q36i", 1, false],
      ["q36ii", 1, false],
      ["q36iii", 2, true],
    ]);
    expect(built.cases).toEqual([{ number: 36, title: "Seats in a hall", stem: "Seats in rows form an AP: 20 in the first row ..." }]);
    expect(paperMarks(built.items)).toBe(4);
  });
});

describe("paper helpers", () => {
  it("parses a stored paper and key, and groups by section", () => {
    const paper = parsePaper({
      cases: [{ number: 3, title: "T", stem: "S" }],
      items: [
        { id: "q1", number: 1, part: null, section: "A", kind: "mcq", marks: 1, chapter: 1, prompt: "p", options: ["a", "b", "c", "d"], or_prompt: null },
        { id: "q2", number: 2, part: null, section: "B", kind: "written", marks: 2, chapter: 1, prompt: "p", options: null, or_prompt: "o" },
        { id: "q3i", number: 3, part: "i", section: "E", kind: "written", marks: 1, chapter: 1, prompt: "p", options: null, or_prompt: null },
      ],
    });
    const groups = groupBySection(paper);
    expect(groups.map((g) => [g.id, g.marks, g.questions])).toEqual([
      ["A", 1, 1],
      ["B", 2, 1],
      ["E", 1, 1],
    ]);
    expect(groups[2].cases).toHaveLength(1);
    expect(itemLabel(paper.items[2])).toBe("Q3 (i)");
    expect(answeredOr({ "q2#or": "B" }, "q2")).toBe(true);
    expect(answeredOr({ "q2#or": "A" }, "q2")).toBe(false);
    const key = parseKey({ q1: { correct_option: 2, explanation: null }, q2: { model_answer: "m", marking_points: [{ point: "p", marks: 2 }], or: null }, bad: 3 });
    expect(Object.keys(key)).toEqual(["q1", "q2"]);
  });
  it("names chapters for the title", () => {
    expect(chaptersLabel([4])).toBe("Chapter 4");
    expect(chaptersLabel([5, 1, 2])).toBe("Chapters 1, 2 and 5");
  });
});

describe("instructions", () => {
  it("tell the AI the level, the chapters and to describe figures in words", () => {
    const text = paperRules({ ...ctx, level: "basic", chapters: [{ id: "c4", number: 4, title: "Quadratic Equations", sections: ["4.1 Introduction"] }] });
    expect(text).toContain("Mathematics BASIC paper (code 241)");
    expect(text).toContain("Chapter 4: Quadratic Equations (topics: 4.1 Introduction)");
    expect(text).toContain("never \"in the given figure\"");
  });
  it("Maths marking follows the CBSE rules (no double penalty, any correct method), named as a board-style paper", () => {
    const text = markingInstructions({ ...ctx, chapterNumber: 0, chapterTitle: "P", paperName: "Mathematics · Chapter 4 · 25 marks" }, []);
    expect(text).toContain("board-style practice paper (\"Mathematics · Chapter 4 · 25 marks\")");
    expect(text).toContain("A mistake is penalised only once");
    expect(text).toContain("Any correct method gets full marks");
    const science = markingInstructions({ ...ctx, subject: "Science", chapterNumber: 2, chapterTitle: "Acids" }, []);
    expect(science).not.toContain("Any correct method gets full marks");
    expect(science).toContain("This is Science");
    expect(science).toContain("chapter test (Chapter 2");
  });
});

describe("Class 9 Ganita Manjari chapter weights", () => {
  const titles = [
    "Orienting Yourself: The Use of Coordinates",
    "Introduction to Linear Polynomials",
    "The World of Numbers",
    "Exploring Algebraic Identities",
    "I’m Up and Down, and Round and Round",
    "Measuring Space: Perimeter and Area",
    "The Mathematics of Maybe: Introduction to Probability",
    "Predicting What Comes Next: Exploring Sequences and Progressions",
    "Propositions and their Converses",
    "How Quantities Combine: Understanding Data",
    "The World of Algorithms",
    "Quadrilaterals",
    "Two Variables, One Line",
    "Math of Space: Surface Area and Volume",
  ];
  it("matches every chapter of the live book to a CBSE unit share", () => {
    expect(titles.map((t) => chapterWeight("9", t))).toEqual([4, 5, 7, 5, 8, 6, 4, 5, 9, 6, 3, 8, 5, 8]);
  });
});
