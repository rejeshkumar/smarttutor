import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { matchInstructions, parseMatches, parseReadPaper, readPaperInstructions, type BookOutline } from "@/lib/ai/board";
import { AiProviderError } from "@/lib/ai/types";

const outline: BookOutline = [
  { number: 5, title: "Life Processes", sections: [] },
  {
    number: 9,
    title: "Light",
    sections: [
      { number: 1, code: "9.1", title: "Reflection", pageTitles: ["Laws of reflection"] },
      { number: 2, code: "9.2", title: "Spherical mirrors", pageTitles: [] },
    ],
  },
];
const subject = { board: "CBSE", grade: "10", subject: "Science", textbook: "Science" };

describe("reading a board paper", () => {
  it("cleans the AI's questions and their places in the book", () => {
    const out = parseReadPaper(
      {
        set_code: "31/1/1",
        questions: [
          { question_number: "Q.1", marks: 1, kind: "mcq", prompt: "Pick one option here", options: ["(a) 30°", "b) 60°"], answer: "(b) 60°", marking_points: [], has_figure: false, chapter_number: 9, section_number: 1 },
          { question_number: "21", marks: 3, kind: "short", prompt: "Find the image distance.", options: ["x"], answer: "v = -30 cm", marking_points: [{ point: "Formula", marks: 1 }, { point: "Answer", marks: 1 }], has_figure: true, chapter_number: 9, section_number: 7 },
          { question_number: "21", marks: 3, kind: "short", prompt: "Duplicate number", options: [], answer: null, marking_points: [], has_figure: false, chapter_number: 9, section_number: 1 },
          { question_number: "30", marks: 2, kind: "weird", prompt: "Name two renewable sources.", options: [], answer: "", marking_points: [], has_figure: false, chapter_number: 14, section_number: 1 },
          { question_number: "31", marks: 0, kind: "short", prompt: "No marks", options: [], answer: null, marking_points: [], has_figure: false, chapter_number: 5, section_number: null },
        ],
      },
      outline,
    );
    expect(out.map((q) => q.questionNumber)).toEqual(["1", "21", "30"]);
    expect(out[0]).toMatchObject({ options: ["30°", "60°"], chapterNumber: 9, sectionNumber: 1 });
    expect(out[1]).toMatchObject({ options: [], sectionNumber: null, hasFigure: true });
    expect(out[1].markingPoints.reduce((n, p) => n + p.marks, 0)).toBe(3);
    expect(out[2]).toMatchObject({ kind: "short", chapterNumber: null, sectionNumber: null, answer: null });
  });

  it("fails clearly when nothing usable comes back", () => {
    expect(() => parseReadPaper({ questions: [] }, outline)).toThrow(AiProviderError);
    expect(() => parseReadPaper({ nope: 1 }, outline)).toThrow(AiProviderError);
  });

  it("tells the AI about the scheme, the set and the book", () => {
    const text = readPaperInstructions(subject, outline, "31/1/1", true);
    expect(text).toContain("set 31/1/1");
    expect(text).toContain("marking scheme");
    expect(text).toContain("Section 2: 9.2 Spherical mirrors");
    expect(text).toContain("no sections yet");
    expect(matchInstructions(subject, outline, ["Q one"])).toContain("### Question 1\nQ one");
  });

  it("matches every question or fails", () => {
    const places = parseMatches(
      { matches: [{ question: 2, chapter_number: 9, section_number: 2 }, { question: 1, chapter_number: 99, section_number: 1 }] },
      outline,
      2,
    );
    expect(places).toEqual([
      { chapterNumber: null, sectionNumber: null },
      { chapterNumber: 9, sectionNumber: 2 },
    ]);
    expect(() => parseMatches({ matches: [{ question: 1, chapter_number: 9, section_number: 1 }] }, outline, 2)).toThrow(AiProviderError);
  });
});
