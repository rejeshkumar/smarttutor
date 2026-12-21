import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { paperRules, parseCaseReply, parseMcqReply, writeBoardPaper, type PaperContext } from "@/lib/ai/board-paper";
import type { AiProvider } from "@/lib/ai/types";
import { paperMarks } from "@/lib/papers/paper";
import { markingInstructions } from "@/lib/ai/exam";
import { isMathsSubject, isScienceSubject } from "@/lib/exam/subject-style";
import { PAPER_SIZES, shareOut, type PaperChapter } from "@/lib/papers/blueprint";
import { groupBySection, parsePaper, sectionName } from "@/lib/papers/paper";
import { planScience, scienceChapter, scienceInstructions } from "@/lib/papers/science";
import { SCIENCE_FACTS, SCIENCE_TIPS, SCIENCE_WARM_UPS, waitingFun } from "@/lib/papers/waiting-fun";

const CLASS_10 = [
  "Chemical Reactions and Equations",
  "Acids, Bases and Salts",
  "Metals and Non-metals",
  "Carbon and its Compounds",
  "Life Processes",
  "Control and Coordination",
  "How do Organisms Reproduce?",
  "Heredity",
  "Light – Reflection and Refraction",
  "The Human Eye and the Colourful World",
  "Electricity",
  "Magnetic Effects of Electric Current",
  "Our Environment",
].map((title, i): PaperChapter => ({ id: `c${i + 1}`, number: i + 1, title }));

const CLASS_9 = [
  "Exploration: Entering the World of Secondary Science",
  "Cell: The Building Block of Life",
  "Tissues in Action",
  "Describing Motion Around Us",
  "Exploring Mixtures and their Separation",
  "How Forces Affect Motion",
  "Work, Energy, and Simple Machines",
  "Journey Inside the Atom",
  "Atomic Foundations of Matter",
  "Sound Waves: Characteristics and Applications",
  "Reproduction: How Life Continues",
  "Patterns in Life: Diversity and Classification",
  "Earth as a System: Energy, Matter, and Life",
].map((title, i): PaperChapter => ({ id: `n${i + 1}`, number: i + 1, title }));

const marksOf = (slots: Array<{ marks: number }>) => slots.reduce((n, s) => n + s.marks, 0);

describe("science subjects", () => {
  it("knows Science from Social Science and Maths", () => {
    expect(isScienceSubject("Science")).toBe(true);
    expect(isScienceSubject("Social Science")).toBe(false);
    expect(isScienceSubject("Mathematics")).toBe(false);
    expect(isMathsSubject("Science")).toBe(false);
  });
  it("puts every Class 10 chapter in Biology, Chemistry or Physics with the 2026 weights (30/25/25)", () => {
    const by = { biology: 0, chemistry: 0, physics: 0 };
    for (const c of CLASS_10) {
      const s = scienceChapter("10", c.title);
      by[s.discipline] += s.marks;
    }
    expect(by).toEqual({ biology: 30, chemistry: 25, physics: 25 });
    expect(scienceChapter("10", "The Human Eye and the Colourful World").discipline).toBe("physics");
    expect(scienceChapter("10", "Magnetic Effects of Electric Current").discipline).toBe("physics");
    expect(scienceChapter("10", "Our Environment").discipline).toBe("biology");
  });
  it("places the new Class 9 Exploration chapters", () => {
    const d = (i: number) => scienceChapter("9", CLASS_9[i - 1].title).discipline;
    expect([2, 3, 11, 12, 13].map(d)).toEqual(["biology", "biology", "biology", "biology", "biology"]);
    expect([5, 8, 9].map(d)).toEqual(["chemistry", "chemistry", "chemistry"]);
    expect([1, 4, 6, 7, 10].map(d)).toEqual(["physics", "physics", "physics", "physics", "physics"]);
  });
});

describe("science paper plan", () => {
  it("a full paper on the whole book is the 2026 board paper: 39 questions, Biology 30, Chemistry 25, Physics 25", () => {
    const plan = planScience(80, CLASS_10, "10");
    expect(plan.minutes).toBe(180);
    expect(plan.slots).toHaveLength(39);
    expect(marksOf(plan.slots)).toBe(80);
    expect(plan.sections.map((s) => [s.id, s.name, s.marks, s.questions])).toEqual([
      ["A", "Biology", 30, 16],
      ["B", "Chemistry", 25, 13],
      ["C", "Physics", 25, 10],
    ]);
    const n = (k: number) => plan.slots.find((s) => s.number === k)!;
    // Biology: Q1-7 MCQ, Q8-9 A-R, Q10-12 2 marks (Q12 OR), Q13-14 3 marks, Q15 case, Q16 5 marks.
    expect([n(7).kind, n(8).kind, n(9).kind, n(10).marks, n(13).marks, n(15).kind, n(16).marks]).toEqual(["mcq", "assertion_reason", "assertion_reason", 2, 3, "case_study", 5]);
    expect(n(12).choice).toBe(true);
    expect(n(11).choice).toBe(false);
    // Chemistry: Q17-23 MCQ, Q24 A-R, Q25 2 marks, Q26-27 3 marks (Q27 OR), Q28 case, Q29 5 marks.
    expect([n(17).section, n(24).kind, n(25).marks, n(27).choice, n(28).kind, n(29).marks]).toEqual(["B", "assertion_reason", 2, true, "case_study", 5]);
    // Physics: Q30-31 MCQ, Q32 A-R, Q33-34 2 marks, Q35-37 3 marks, Q38 case, Q39 5 marks (OR).
    expect([n(30).section, n(32).kind, n(33).marks, n(37).marks, n(38).kind, n(39).choice]).toEqual(["C", "assertion_reason", 2, 3, "case_study", true]);
    // Every chapter is asked, and each question is from a chapter of its own subject.
    expect(new Set(plan.slots.map((s) => s.chapterId)).size).toBe(13);
    for (const s of plan.slots) {
      const chapter = CLASS_10.find((c) => c.id === s.chapterId)!;
      const want = { A: "biology", B: "chemistry", C: "physics" }[s.section as "A" | "B" | "C"];
      expect(scienceChapter("10", chapter.title).discipline).toBe(want);
    }
  });

  it("every size adds up on any chapters, with case studies and long answers having an OR", () => {
    const picks = [[CLASS_10[0]], [CLASS_10[4], CLASS_10[10]], CLASS_10.slice(0, 4), CLASS_10, [CLASS_10[1], CLASS_10[7], CLASS_10[8]], CLASS_9, [CLASS_9[3]]];
    for (const total of PAPER_SIZES) {
      for (const chapters of picks) {
        const grade = chapters === CLASS_9 || chapters[0].id.startsWith("n") ? "9" : "10";
        const plan = planScience(total, chapters, grade);
        expect(marksOf(plan.slots)).toBe(total);
        expect(plan.sections.reduce((n, s) => n + s.marks, 0)).toBe(total);
        expect(plan.slots.map((s) => s.number)).toEqual(plan.slots.map((_, i) => i + 1));
        for (const s of plan.slots) {
          if (s.kind === "case_study" || s.marks === 5) expect(s.choice).toBe(true);
          if (s.kind === "mcq" || s.kind === "assertion_reason") expect(s.choice).toBe(false);
          expect(chapters.some((c) => c.id === s.chapterId)).toBe(true);
        }
        // Sections run in board order: MCQ, A-R, 2, 3, case, 5.
        for (const sec of plan.sections) {
          const order = plan.slots.filter((s) => s.section === sec.id).map((s) => (s.kind === "mcq" ? 0 : s.kind === "assertion_reason" ? 1 : s.kind === "case_study" ? 4 : s.marks === 2 ? 2 : s.marks === 3 ? 3 : 5));
          expect(order).toEqual([...order].sort((a, b) => a - b));
        }
      }
    }
  });

  it("a one-chapter paper has one section with the board's mix", () => {
    const plan = planScience(25, [CLASS_10[1]], "10");
    expect(plan.sections.map((s) => s.name)).toEqual(["Chemistry"]);
    expect(plan.sections[0].id).toBe("A");
    expect(plan.slots.filter((s) => s.kind === "case_study")).toHaveLength(1);
    expect(plan.slots.filter((s) => s.kind === "assertion_reason")).toHaveLength(1);
    expect(plan.slots.filter((s) => s.marks === 5)).toHaveLength(1);
    expect(plan.minutes).toBe(60);
  });

  it("chemistry and physics only: two sections, sized by their weight", () => {
    const plan = planScience(50, [...CLASS_10.slice(0, 4), CLASS_10[10]], "10");
    expect(plan.sections.map((s) => [s.id, s.name])).toEqual([
      ["A", "Chemistry"],
      ["B", "Physics"],
    ]);
    expect(plan.sections[0].marks).toBeGreaterThan(plan.sections[1].marks);
  });

  it("instructions name the sections and their question numbers", () => {
    const lines = scienceInstructions(planScience(80, CLASS_10, "10"));
    expect(lines[0]).toBe("This question paper has 39 questions. All questions are compulsory.");
    expect(lines[1]).toContain("Section A, Biology: questions 1 to 16 (30 marks)");
    expect(lines[1]).toContain("Section C, Physics: questions 30 to 39 (25 marks)");
  });

  it("shareOut gives every group a question when it can", () => {
    expect(shareOut([5, 4, 3, 2, 1], [10, 1, 1]).sort()).toEqual([0, 0, 0, 1, 2].sort());
  });
});

describe("science paper writing and marking", () => {
  const ctx: PaperContext = {
    board: "CBSE",
    grade: "10",
    subject: "Science",
    textbook: "Science",
    level: "standard",
    style: "science",
    chapters: [{ id: "c2", number: 2, title: "Acids, Bases and Salts", sections: [], discipline: "Chemistry" }],
  };
  it("tells the AI it is the 2026 Science paper", () => {
    const text = paperRules(ctx);
    expect(text).toContain("Science (code 086)");
    expect(text).toContain("Chapter 2: Acids, Bases and Salts [Chemistry]");
    expect(text).toContain("balanced");
    expect(text).not.toContain("Mathematics");
  });
  it("keeps a question's section (MCQ and case studies are in any Science section)", () => {
    const mcq = parseMcqReply(
      { questions: [{ number: 20, prompt: "Which acid is in the stomach?", working: "", options: ["HCl", "H2SO4", "HNO3", "Acetic acid"], correct_option: 0, explanation: "HCl" }] },
      [{ number: 20, section: "B", marks: 1, kind: "mcq", choice: false, chapterId: "c2" }],
      ctx,
    );
    expect(mcq.items[0].section).toBe("B");
    const part = (marks: number) => ({ prompt: "Question?", model_answer: "Answer", marking_points: [{ point: "p", marks }], or_question: null });
    const cases = parseCaseReply(
      { cases: [{ number: 28, title: "Indicators", stem: "A student tests four solutions with universal indicator ...", parts: [part(1), part(1), { ...part(2), or_question: part(2) }] }] },
      [{ number: 28, section: "B", marks: 4, kind: "case_study", choice: true, chapterId: "c2" }],
      ctx,
    );
    expect(cases.items.map((i) => i.section)).toEqual(["B", "B", "B"]);
  });
  it("marks Science the CBSE Science way", () => {
    const text = markingInstructions({ board: "CBSE", grade: "10", subject: "Science", textbook: "Science", chapterNumber: 0, chapterTitle: "P", paperName: "Science · 80 marks" }, []);
    expect(text).toContain("This is Science");
    expect(text).toContain("unbalanced");
    expect(text).toContain("any other suitable example");
  });
  it("groups a Science paper by subject, with case studies inside each section", () => {
    const paper = parsePaper({
      cases: [{ number: 2, title: "T", stem: "S" }],
      items: [
        { id: "q1", number: 1, part: null, section: "A", kind: "mcq", marks: 1, chapter: 5, prompt: "p", options: ["a", "b", "c", "d"], or_prompt: null },
        { id: "q2i", number: 2, part: "i", section: "A", kind: "written", marks: 1, chapter: 5, prompt: "p", options: null, or_prompt: null },
        { id: "q2ii", number: 2, part: "ii", section: "A", kind: "written", marks: 1, chapter: 5, prompt: "p", options: null, or_prompt: null },
        { id: "q3", number: 3, part: null, section: "B", kind: "written", marks: 5, chapter: 1, prompt: "p", options: null, or_prompt: "o" },
      ],
      layout: { style: "science", sections: [{ id: "A", name: "Biology" }, { id: "B", name: "Chemistry" }], instructions: ["x"] },
    });
    const groups = groupBySection(paper);
    expect(groups.map((g) => [g.id, g.name, g.marks])).toEqual([
      ["A", "Biology", 3],
      ["B", "Chemistry", 5],
    ]);
    expect(groups[0].blocks.map((b) => [b.number, b.items.length, b.case?.title ?? null])).toEqual([
      [1, 1, null],
      [2, 2, "T"],
    ]);
    // Older papers have no layout: Maths names.
    expect(sectionName(undefined, "E")).toBe("Case study");
  });
});

describe("writing a whole Science paper", () => {
  it("fills all 39 questions of the board paper from four requests, each with Science rules", async () => {
    const plan = planScience(80, CLASS_10, "10");
    const systems: string[] = [];
    const pts = (marks: number) => [{ point: "Value point", marks }];
    const answered = (marks: number) => ({ prompt: "Explain why ...", model_answer: "Because ...", marking_points: pts(marks) });
    const provider: AiProvider = {
      label: "Fake",
      configured: () => true,
      async generateJson(req) {
        systems.push(req.system);
        const numbers = [...req.prompt.matchAll(/- Q(\d+): ([^,]+)/g)].map((m) => ({ n: Number(m[1]), what: m[2] }));
        if (req.schemaName.endsWith("section_a")) {
          return {
            questions: numbers.map(({ n, what }) => ({
              number: n,
              prompt: what.startsWith("Assertion") ? "Assertion (A): ...\nReason (R): ..." : `Question ${n}?`,
              working: "",
              options: what.startsWith("Assertion") ? [] : ["w", "x", "y", "z"],
              correct_option: 1,
              explanation: "",
            })),
          };
        }
        if (req.schemaName.endsWith("section_e")) {
          return {
            cases: numbers.map(({ n }) => ({
              number: n,
              title: "Case",
              stem: "A passage about an experiment ...",
              parts: [answered(1), answered(1), { ...answered(2), or_question: answered(2) }].map((p) => ({ or_question: null, ...p })),
            })),
          };
        }
        return {
          questions: numbers.map(({ n }) => {
            const slot = plan.slots.find((s) => s.number === n)!;
            return { number: n, ...answered(slot.marks), or_question: slot.choice ? answered(slot.marks) : null };
          }),
        };
      },
    };
    const ctx: PaperContext = {
      board: "CBSE",
      grade: "10",
      subject: "Science",
      textbook: "Science",
      level: "standard",
      style: "science",
      chapters: CLASS_10.map((c) => ({ ...c, sections: [] })),
    };
    const { paper, key } = await writeBoardPaper(provider, ctx, plan.slots);
    expect(systems).toHaveLength(4);
    for (const s of systems) expect(s).toContain("Science (code 086)");
    expect(paperMarks(paper.items)).toBe(80);
    expect(paper.cases.map((c) => c.number)).toEqual([15, 28, 38]);
    expect(Object.keys(key)).toHaveLength(paper.items.length);
    const groups = groupBySection({ ...paper, layout: { style: "science", sections: plan.sections.map((s) => ({ id: s.id, name: s.name })), instructions: [] } });
    expect(groups.map((g) => [g.name, g.marks, g.questions])).toEqual([
      ["Biology", 30, 16],
      ["Chemistry", 25, 13],
      ["Physics", 25, 10],
    ]);
  });
});

describe("science waiting fun", () => {
  it("has checkable warm-ups, facts and tips", () => {
    for (const w of SCIENCE_WARM_UPS) {
      expect(w.options).toHaveLength(4);
      expect(w.answer).toBeGreaterThanOrEqual(0);
      expect(w.answer).toBeLessThan(4);
      expect(new Set(w.options).size).toBe(4);
    }
    expect(SCIENCE_WARM_UPS.length).toBeGreaterThanOrEqual(15);
    expect(SCIENCE_FACTS.length).toBeGreaterThanOrEqual(10);
    expect(SCIENCE_TIPS.length).toBeGreaterThanOrEqual(10);
    expect(waitingFun("science").warmUps).toBe(SCIENCE_WARM_UPS);
  });
});
