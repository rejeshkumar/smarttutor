import { describe, expect, it } from "vitest";
import { ncertBook } from "@/lib/ncert/catalogue";
import {
  GUESS_FILE_FORMAT,
  guessChapters,
  guessNumber,
  guessToBoardPaper,
  parseGuessFile,
  practiceAnswer,
  practiceQuestions,
  type GuessPaper,
  type GuessQuestion,
} from "@/lib/papers/guess";
import { groupBySection, isWrittenKey, paperMarks, parseKey, parsePaper, settleHomeMarks } from "@/lib/papers/paper";
import { parsePracticeMarks } from "@/lib/papers/practice-marks";
import { plainText, richBlocks } from "@/lib/papers/rich-text";

// Every question here is made up for the tests. Real guess papers are never kept in this
// repository: an admin uploads them (/admin/guess-papers).
const BIO = "Life Processes";
const CHEM = "Acids, Bases and Salts";
const PHY = "Electricity";

const written = (marks: number, name: string) => ({
  prompt: `Prompt ${name}`,
  answer: `Answer ${name}`,
  points: Array.from({ length: marks * 2 }, (_, i) => ({ point: `${name} step ${i + 1}`, marks: 0.5 })),
});

/** 80 marks: per subject, some MCQs, one A-R, a 2-mark, a case and 5-mark questions with an OR. */
function makePaper(number: number): GuessPaper {
  const questions: GuessQuestion[] = [];
  const add = (q: Record<string, unknown>) => questions.push({ number: questions.length + 1, ...q } as GuessQuestion);
  for (const [chapter, mcqs, fives] of [
    [BIO, 8, 3],
    [CHEM, 8, 2],
    [PHY, 8, 2],
  ] as const) {
    for (let i = 0; i < mcqs - 1; i++) add({ chapter, kind: "mcq", marks: 1, prompt: `Pick ${i}`, options: ["w", "x", "y", "z"], correct: 2, explanation: "Because y." });
    add({ chapter, kind: "assertion_reason", marks: 1, prompt: "Assertion (A): a\nReason (R): r", correct: 1, explanation: "Both true." });
    if (chapter !== BIO) add({ chapter, kind: "written", marks: 2, ...written(2, "two"), or: null });
    if (chapter === CHEM) add({ chapter, kind: "written", marks: 2, ...written(2, "extra"), or: written(2, "extra-or") });
    add({ chapter, kind: "case", marks: 4, title: "A case", stem: "Look:\n| a | b |\n| 1 | 2 |", parts: [written(1, "i"), written(1, "ii"), written(2, "iii"), written(2, "iii-or")] });
    for (let i = 0; i < fives; i++) add({ chapter, kind: "written", marks: 5, ...written(5, "five"), or: written(5, "five-or") });
  }
  add({ chapter: PHY, kind: "written", marks: 3, ...written(3, "last"), or: null });
  return { number, title: `Guess paper ${number}`, questions };
}
const file = (papers: unknown[], extra = {}) => JSON.stringify({ format: GUESS_FILE_FORMAT, grade: "10", subject: "science", papers, ...extra });
const book = ncertBook("class-10-science")!.chapters.map((c) => ({ id: `id-${c.number}`, number: c.number, title: c.title }));

describe("guess papers file", () => {
  it("accepts a right file", () => {
    const r = parseGuessFile(file([makePaper(1), makePaper(2)]));
    expect(r).toMatchObject({ ok: true });
  });

  it("says what is wrong, and refuses the whole file", () => {
    const errors = (text: string) => {
      const r = parseGuessFile(text);
      return r.ok ? "" : r.errors.join(" ");
    };
    expect(errors("not json")).toContain("isn't a guess papers file");
    expect(errors(file([makePaper(1)], { format: "other" }))).toContain("format");
    expect(errors(file([makePaper(1), makePaper(1)]))).toContain("same number");

    const steps = makePaper(1);
    const q = steps.questions.find((x) => x.kind === "written")!;
    if (q.kind === "written") q.points.pop();
    expect(errors(file([steps]))).toMatch(/marking steps add up to 4\.5, not 5/);

    const chapter = makePaper(1);
    chapter.questions[0].chapter = "Algebra";
    expect(errors(file([chapter]))).toContain('no chapter called "Algebra"');

    const short = makePaper(1);
    short.questions.pop();
    expect(errors(file([short]))).toContain("add up to 77, not 80");

    const order = makePaper(1);
    order.questions[0].chapter = PHY;
    expect(errors(file([order]))).toContain("Biology comes first");

    const figure = makePaper(1);
    const first = figure.questions[0];
    if (first.kind === "mcq") first.prompt = "See\n[[figure: no-such-thing]]";
    expect(errors(file([figure]))).toContain("figure");
  });
});

describe("sitting a guess paper", () => {
  const { paper, key, chapterIds } = guessToBoardPaper(makePaper(3), "10", book);

  it("becomes an 80-mark board-style paper in subject sections", () => {
    const saved = parsePaper(JSON.parse(JSON.stringify(paper)));
    expect(paperMarks(saved.items)).toBe(80);
    expect(groupBySection(saved).map((s) => s.name)).toEqual(["Biology", "Chemistry", "Physics"]);
    expect(saved.layout?.instructions[1]).toContain("3 sections");
    expect(guessNumber(saved.bank)).toBe(3);
    expect(chapterIds.sort()).toEqual(["id-11", "id-2", "id-5"]);
    expect(saved.items[0].chapter).toBe(5);
  });

  it("has a key for every question, with ten half-mark steps kept, and no answers on the paper", () => {
    const k = parseKey(JSON.parse(JSON.stringify(key)));
    for (const i of paper.items) {
      const e = k[i.id];
      expect(e, i.id).toBeDefined();
      if (isWrittenKey(e)) {
        expect(e.marking_points.reduce((n, p) => n + p.marks, 0)).toBe(i.marks);
        expect(e.or !== null).toBe(i.or_prompt !== null);
      }
    }
    expect(JSON.stringify({ ...paper, layout: null })).not.toMatch(/Answer |step \d|Because y/);
  });

  it("is marked at home step by step", () => {
    const five = paper.items.find((i) => i.marks === 5)!;
    const marking = settleHomeMarks(paper, key, { [five.id]: "my answer" }, {}, { [five.id]: Array(10).fill(0.5) });
    expect(marking[five.id].awarded).toBe(5);
  });

  it("still works when the book lacks some chapters", () => {
    const only = guessToBoardPaper(makePaper(1), "10", book.filter((c) => c.title === PHY));
    expect(only.chapterIds).toEqual(["id-11"]);
    expect(only.paper.items[0].chapter).toBe(5);
  });
});

describe("practising by chapter", () => {
  const papers = [makePaper(1), makePaper(2)];

  it("counts each chapter's questions and marks", () => {
    const chapters = guessChapters(papers, "10");
    expect(chapters.map((c) => c.title)).toEqual([CHEM, BIO, PHY]);
    expect(chapters.reduce((n, c) => n + c.marks, 0)).toBe(160);
  });

  it("gives questions without answers, and an answer by its question", () => {
    const qs = practiceQuestions(papers, "10", "s10-5");
    expect(qs).toHaveLength(24);
    expect(qs.map((q) => q.marks)).toEqual([...qs.map((q) => q.marks)].sort((a, b) => a - b));
    expect(JSON.stringify(qs)).not.toMatch(/Answer |step \d|Because y|correct"/);
    const c = qs.find((q) => q.case)!;
    const a = practiceAnswer(papers, c.ref);
    expect(a?.kind === "written" && a.answers.map((x) => x.answer)).toEqual(["Answer i", "Answer ii", "Answer iii", "Answer iii-or"]);
    expect(practiceAnswer(papers, "1-1")).toMatchObject({ kind: "mcq", correct: 2 });
    expect(practiceAnswer(papers, "9-1")).toBeNull();
  });

  it("reads kept marks safely", () => {
    expect(parsePracticeMarks('{"1-2":"right","1-3":"again","x":5}')).toEqual({ "1-2": "right", "1-3": "again" });
    expect(parsePracticeMarks("oops")).toEqual({});
    expect(parsePracticeMarks(null)).toEqual({});
  });
});

describe("text with tables and figures", () => {
  it("splits text, tables and figures in order", () => {
    const blocks = richBlocks("One\ntwo\n| h1 |  |\n| a | b |\nThree\n[[figure: solenoid]]\n[[figure: nope]]");
    expect(blocks).toEqual([
      { type: "text", text: "One\ntwo" },
      { type: "table", rows: [["h1", ""], ["a", "b"]] },
      { type: "text", text: "Three" },
      { type: "figure", id: "solenoid" },
    ]);
  });

  it("leaves other text alone, like |x| = 3", () => {
    expect(richBlocks("|x| = 3\n\nso x = ±3")).toEqual([{ type: "text", text: "|x| = 3\n\nso x = ±3" }]);
  });

  it("puts a figure in words for the AI marker", () => {
    expect(plainText("See\n[[figure: bread-mould]]")).toMatch(/^See\n\(Figure: Bread mould/);
  });
});
