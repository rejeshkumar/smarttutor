import { describe, expect, it } from "vitest";
import { ChapterDraft, chapterDraftInstructions } from "@/lib/ai/chapter-draft";
import { claudeOutputText } from "@/lib/ai/anthropic-response";
import { geminiOutputText } from "@/lib/ai/gemini-response";
import { outputText } from "@/lib/ai/openai-response";
import { AiProviderError } from "@/lib/ai/types";
import { QuizQuestionUpdate } from "@/lib/admin/validation";

const page = {
  title: "What work means",
  teaching_text: "Work is done when a force moves something.",
  practical_example: "  ",
  activity: null,
  key_point: "Force and movement both matter.",
  formula: null,
  printed_page_ref: "116",
};
const draft = {
  sections: [{ code: "7.1", title: "Work", page_start: 116, page_end: 118, pages: [page] }],
  questions: [
    {
      section_code: "7.1",
      prompt: "Which is work?",
      options: ["Pushing a wall", "Lifting a bag", "Holding a book still", "Thinking"],
      correct_option: 1,
      explanation: "The bag moves in the direction of the force.",
      difficulty: "easy",
    },
  ],
};

describe("AI chapter draft schema", () => {
  it("accepts a well-formed draft and blanks whitespace-only fields", () => {
    const d = ChapterDraft.parse(draft);
    expect(d.sections[0].pages[0].practical_example).toBeNull();
    expect(d.questions[0].correct_option).toBe(1);
  });

  it("rejects a correct answer that points past the options", () => {
    const bad = { ...draft, questions: [{ ...draft.questions[0], correct_option: 4 }] };
    expect(ChapterDraft.safeParse(bad).success).toBe(false);
  });

  it("rejects a section with no pages and a draft with no sections", () => {
    expect(ChapterDraft.safeParse({ ...draft, sections: [{ ...draft.sections[0], pages: [] }] }).success).toBe(false);
    expect(ChapterDraft.safeParse({ sections: [], questions: [] }).success).toBe(false);
  });

  it("tells the model the class, chapter and to write in its own words", () => {
    const text = chapterDraftInstructions({
      board: "CBSE",
      grade: "9",
      subject: "Science",
      textbook: "Exploration",
      chapterNumber: 7,
      chapterTitle: "Work, Energy and Simple Machines",
    });
    expect(text).toContain("Class 9 Science");
    expect(text).toContain('Chapter 7, "Work, Energy and Simple Machines"');
    expect(text).toContain("Do not copy sentences from the book");
  });
});

describe("OpenAI response reading", () => {
  it("returns the output text", () => {
    const body = {
      status: "completed",
      output: [
        { type: "reasoning" },
        { type: "message", content: [{ type: "output_text", text: '{"ok":true}' }] },
      ],
    };
    expect(outputText(body)).toBe('{"ok":true}');
  });

  it("explains a truncated or refused answer", () => {
    expect(() => outputText({ status: "incomplete", incomplete_details: { reason: "max_output_tokens" } })).toThrow(
      /too long/,
    );
    expect(() => outputText({ output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }] })).toThrow(
      AiProviderError,
    );
    expect(() => outputText({ output: [] })).toThrow(AiProviderError);
  });
});

describe("quiz question form", () => {
  const id = "00000000-0000-4000-8000-000000000001";

  it("drops blank option boxes and renumbers the correct answer", () => {
    const q = QuizQuestionUpdate.parse({
      id,
      prompt: " Which is work? ",
      option0: "Pushing a wall",
      option1: "",
      option2: "Lifting a bag",
      option3: "Thinking",
      correctOption: "2",
      explanation: "",
      difficulty: "",
      sectionId: "",
      status: "published",
    });
    expect(q).toMatchObject({
      prompt: "Which is work?",
      options: ["Pushing a wall", "Lifting a bag", "Thinking"],
      correctOption: 1,
      explanation: null,
      difficulty: null,
      sectionId: null,
      status: "published",
    });
  });

  it("rejects a correct answer on a blank box or fewer than two options", () => {
    expect(
      QuizQuestionUpdate.safeParse({ id, prompt: "Q", option0: "a", option1: "", option2: "c", correctOption: "1" }).success,
    ).toBe(false);
    expect(QuizQuestionUpdate.safeParse({ id, prompt: "Q", option0: "a", correctOption: "0" }).success).toBe(false);
  });
});

describe("Claude response reading", () => {
  it("joins the text blocks", () => {
    expect(
      claudeOutputText({
        stop_reason: "end_turn",
        content: [{ type: "thinking", text: "" }, { type: "text", text: '{"a":' }, { type: "text", text: "1}" }],
      }),
    ).toBe('{"a":1}');
  });

  it("explains a refusal, a cut-off answer or an empty one", () => {
    expect(() => claudeOutputText({ stop_reason: "refusal", content: [] })).toThrow(/declined/);
    expect(() => claudeOutputText({ stop_reason: "max_tokens", content: [{ type: "text", text: "{" }] })).toThrow(
      /too long/,
    );
    expect(() => claudeOutputText({ stop_reason: "end_turn", content: [] })).toThrow(AiProviderError);
  });
});

describe("Gemini response reading", () => {
  it("joins the answer parts and skips thoughts", () => {
    expect(
      geminiOutputText({
        candidates: [
          { finishReason: "STOP", content: { parts: [{ text: "thinking", thought: true }, { text: '{"a":1}' }] } },
        ],
      }),
    ).toBe('{"a":1}');
  });

  it("explains blocked, cut-off, copied and empty answers", () => {
    expect(() => geminiOutputText({ promptFeedback: { blockReason: "OTHER" } })).toThrow(/declined/);
    expect(() => geminiOutputText({ candidates: [{ finishReason: "MAX_TOKENS" }] })).toThrow(/too long/);
    expect(() => geminiOutputText({ candidates: [{ finishReason: "RECITATION" }] })).toThrow(/wording/);
    expect(() => geminiOutputText({ candidates: [] })).toThrow(AiProviderError);
  });
});
