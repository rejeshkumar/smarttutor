import { z } from "zod";

/**
 * Practical Maths pages. A lesson page is a teaching page (the explanation) or one that solves
 * problems: a worked example, a "your turn" problem, a common mistake, or a practice set. The
 * problem is stored as data on lesson_pages.problem and drawn by the app (MathsPractice.tsx).
 * Pure, so it is unit-tested.
 */

export const PAGE_KINDS = ["teaching", "worked_example", "your_turn", "mistake", "practice"] as const;
export type PageKind = (typeof PAGE_KINDS)[number];
export type ProblemKind = Exclude<PageKind, "teaching">;

export const PAGE_KIND_LABEL: Record<PageKind, string> = {
  teaching: "Teaching page",
  worked_example: "Worked example",
  your_turn: "Your turn",
  mistake: "Common mistake",
  practice: "Practice",
};

export const PRACTICE_LEVELS = ["easy", "medium", "board"] as const;
export type PracticeLevel = (typeof PRACTICE_LEVELS)[number];
export const PRACTICE_LEVEL_LABEL: Record<PracticeLevel, string> = { easy: "Easy", medium: "Medium", board: "Board-style" };

export type Step = { label: string; work: string; why: string | null };
export type ChoiceOption = { text: string; correct: boolean; feedback: string | null };
export type PracticeItem = { level: PracticeLevel; question: string; working: string | null; answer: string };

export type Problem = {
  /** Small line above the problem, e.g. "Board-style, 3 marks". */
  label: string | null;
  problem: string;
  steps: Step[];
  answer: string | null;
  tip: string | null;
  /** your_turn: the key step the learner picks, e.g. "Which two numbers split −10x?" */
  ask: string | null;
  options: ChoiceOption[];
  hints: string[];
  /** mistake: the wrong working, why it is wrong, the right working and the rule to remember. */
  wrong: string | null;
  because: string | null;
  right: string | null;
  rule: string | null;
  /** practice: the problems of the set. */
  items: PracticeItem[];
};

export function isPageKind(v: unknown): v is PageKind {
  return typeof v === "string" && (PAGE_KINDS as readonly string[]).includes(v);
}

const text = (max: number) => z.string().trim().min(1).max(max);
const maybe = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

const StepSchema = z.object({ label: text(200), work: text(1500), why: maybe(800) });
const OptionSchema = z.object({
  text: text(300),
  correct: z.boolean().nullish().transform((v) => v === true),
  feedback: maybe(600),
});
const ItemSchema = z.object({
  level: z
    .string()
    .nullish()
    .transform((v): PracticeLevel => {
      const l = (v ?? "").toLowerCase();
      return l.startsWith("board") || l === "hard" ? "board" : l === "medium" ? "medium" : "easy";
    }),
  question: text(1500),
  working: maybe(3000),
  answer: text(600),
});

const ProblemSchema = z.object({
  label: maybe(120),
  problem: z
    .string()
    .trim()
    .max(1500)
    .nullish()
    .transform((v) => v ?? ""),
  steps: z.array(z.unknown()).nullish(),
  answer: maybe(600),
  tip: maybe(800),
  ask: maybe(300),
  options: z.array(z.unknown()).nullish(),
  hints: z.array(z.unknown()).nullish(),
  wrong: maybe(1500),
  because: maybe(800),
  right: maybe(1500),
  rule: maybe(400),
  items: z.array(z.unknown()).nullish(),
});

/** Keeps the entries of a list that parse, dropping the rest. */
function keep<T>(list: unknown[] | null | undefined, schema: z.ZodType<T>, max: number): T[] {
  const out: T[] = [];
  for (const item of list ?? []) {
    const parsed = schema.safeParse(item);
    if (parsed.success) out.push(parsed.data);
    if (out.length === max) break;
  }
  return out;
}

/**
 * Reads lesson_pages.problem (or an AI reply) for a page of the given kind. Returns null when it
 * can't be shown: a worked example needs steps, a "your turn" a problem, a mistake both workings,
 * a practice set at least one problem. Bad list entries are dropped rather than failing the page.
 */
export function parseProblem(kind: PageKind, value: unknown): Problem | null {
  if (kind === "teaching") return null;
  const parsed = ProblemSchema.safeParse(value);
  if (!parsed.success) return null;
  const p = parsed.data;
  const hints = keep(p.hints, text(600), 3);
  let options = keep(p.options, OptionSchema, 6);
  // A choice is only fair with exactly one right option among at least two.
  if (options.length < 2 || options.filter((o) => o.correct).length !== 1) options = [];
  const problem: Problem = {
    label: p.label,
    problem: p.problem,
    steps: keep(p.steps, StepSchema, 12),
    answer: p.answer,
    tip: p.tip,
    ask: options.length ? p.ask : null,
    options,
    hints,
    wrong: p.wrong,
    because: p.because,
    right: p.right,
    rule: p.rule,
    items: keep(p.items, ItemSchema, 6),
  };
  switch (kind) {
    case "worked_example":
      return problem.problem && problem.steps.length > 0 ? problem : null;
    case "your_turn":
      return problem.problem && (problem.steps.length > 0 || problem.answer) ? problem : null;
    case "mistake":
      return problem.wrong && problem.right ? problem : null;
    case "practice":
      return problem.items.length > 0 ? problem : null;
  }
}

// ---------------------------------------------------------------------------
// The admin's text form: one "Key: value" per line, so a page can be edited without JSON.
// ---------------------------------------------------------------------------

const KEYS = [
  "label",
  "problem",
  "step",
  "work",
  "why",
  "answer",
  "tip",
  "ask",
  "correct option",
  "option",
  "feedback",
  "hint",
  "wrong",
  "because",
  "right",
  "rule",
  "level",
  "question",
  "working",
] as const;
type Key = (typeof KEYS)[number];
const KEY_LINE = new RegExp(`^\\s*(${KEYS.join("|")})\\s*:\\s?(.*)$`, "i");

/** The help shown under the editor box, per kind. */
export const PROBLEM_TEXT_HELP: Record<ProblemKind, string> = {
  worked_example:
    "Label: (optional) · Problem: · then for each step Step: (what you do), Work: (the working) and Why: (the reason) · Answer: · Tip: (optional)",
  your_turn:
    "Problem: · Ask: (the key step to pick) · Option: and one Correct option:, each with an optional Feedback: · Hint: (up to 3) · Step:/Work:/Why: for the full working · Answer:",
  mistake: "Problem: · Wrong: (the wrong working) · Because: (why it is wrong) · Right: (the right working) · Rule:",
  practice: "For each problem Level: (easy, medium or board) · Question: · Working: · Answer:",
};

/**
 * Turns the editor text into a problem. Lines that don't start with a key continue the previous
 * value on a new line, so working can span several lines. Answer: belongs to the practice problem
 * being written once a Level: has started one.
 */
export function problemFromText(raw: string): Record<string, unknown> {
  const out = {
    label: null as string | null,
    problem: "",
    steps: [] as Array<{ label: string; work: string; why: string | null }>,
    answer: null as string | null,
    tip: null as string | null,
    ask: null as string | null,
    options: [] as Array<{ text: string; correct: boolean; feedback: string | null }>,
    hints: [] as string[],
    wrong: null as string | null,
    because: null as string | null,
    right: null as string | null,
    rule: null as string | null,
    items: [] as Array<{ level: string; question: string; working: string | null; answer: string }>,
  };
  // Where the next continuation line goes.
  let append: ((line: string) => void) | null = null;
  const join = (prev: string | null, line: string) => (prev ? `${prev}\n${line}` : line);
  const lastStep = () => {
    if (out.steps.length === 0) out.steps.push({ label: "Step", work: "", why: null });
    return out.steps[out.steps.length - 1];
  };
  const lastItem = () => {
    if (out.items.length === 0) out.items.push({ level: "easy", question: "", working: null, answer: "" });
    return out.items[out.items.length - 1];
  };
  let inItems = false;

  for (const rawLine of raw.replace(/\r\n?/g, "\n").split("\n")) {
    const line = rawLine.trimEnd();
    const m = KEY_LINE.exec(line);
    if (!m) {
      if (line.trim() && append) append(line.trim());
      continue;
    }
    const key = m[1].toLowerCase() as Key;
    const value = m[2].trim();
    switch (key) {
      case "label":
        out.label = value || null;
        append = (l) => (out.label = join(out.label, l));
        break;
      case "problem":
        out.problem = value;
        append = (l) => (out.problem = join(out.problem, l));
        break;
      case "step": {
        const step = { label: value, work: "", why: null as string | null };
        out.steps.push(step);
        append = (l) => (step.label = join(step.label, l));
        break;
      }
      case "work": {
        const step = lastStep();
        step.work = value;
        append = (l) => (step.work = join(step.work, l));
        break;
      }
      case "why": {
        const step = lastStep();
        step.why = value || null;
        append = (l) => (step.why = join(step.why, l));
        break;
      }
      case "answer":
        if (inItems) {
          const item = lastItem();
          item.answer = value;
          append = (l) => (item.answer = join(item.answer, l));
        } else {
          out.answer = value || null;
          append = (l) => (out.answer = join(out.answer, l));
        }
        break;
      case "tip":
        out.tip = value || null;
        append = (l) => (out.tip = join(out.tip, l));
        break;
      case "ask":
        out.ask = value || null;
        append = (l) => (out.ask = join(out.ask, l));
        break;
      case "option":
      case "correct option": {
        const option = { text: value, correct: key === "correct option", feedback: null as string | null };
        out.options.push(option);
        append = (l) => (option.text = join(option.text, l));
        break;
      }
      case "feedback": {
        const option = out.options[out.options.length - 1];
        if (!option) break;
        option.feedback = value || null;
        append = (l) => (option.feedback = join(option.feedback, l));
        break;
      }
      case "hint": {
        out.hints.push(value);
        const at = out.hints.length - 1;
        append = (l) => (out.hints[at] = join(out.hints[at], l));
        break;
      }
      case "wrong":
      case "because":
      case "right":
      case "rule": {
        out[key] = value || null;
        append = (l) => (out[key] = join(out[key], l));
        break;
      }
      case "level": {
        inItems = true;
        out.items.push({ level: value, question: "", working: null, answer: "" });
        append = null;
        break;
      }
      case "question": {
        inItems = true;
        const item = lastItem();
        item.question = value;
        append = (l) => (item.question = join(item.question, l));
        break;
      }
      case "working": {
        inItems = true;
        const item = lastItem();
        item.working = value || null;
        append = (l) => (item.working = join(item.working, l));
        break;
      }
    }
  }
  return out;
}

/** Writes a problem in the editor's text form (the reverse of problemFromText). */
export function problemToText(kind: PageKind, p: Problem | null): string {
  if (!p || kind === "teaching") return "";
  const lines: string[] = [];
  const add = (key: string, value: string | null | undefined) => {
    if (value) lines.push(`${key}: ${value}`);
  };
  if (kind === "practice") {
    p.items.forEach((item, i) => {
      if (i > 0) lines.push("");
      add("Level", item.level);
      add("Question", item.question);
      add("Working", item.working);
      add("Answer", item.answer);
    });
    return lines.join("\n");
  }
  add("Label", p.label);
  add("Problem", p.problem);
  if (kind === "mistake") {
    add("Wrong", p.wrong);
    add("Because", p.because);
    add("Right", p.right);
    add("Rule", p.rule);
    return lines.join("\n");
  }
  if (kind === "your_turn") {
    add("Ask", p.ask);
    for (const o of p.options) {
      add(o.correct ? "Correct option" : "Option", o.text);
      add("Feedback", o.feedback);
    }
    for (const h of p.hints) add("Hint", h);
  }
  for (const s of p.steps) {
    lines.push("");
    add("Step", s.label);
    add("Work", s.work);
    add("Why", s.why);
  }
  if (p.steps.length) lines.push("");
  add("Answer", p.answer);
  add("Tip", p.tip);
  return lines.join("\n");
}

/** Text of a problem page for search and the quick-check "reread this page" match. */
export function problemPlainText(p: Problem | null): string {
  if (!p) return "";
  return [
    p.problem,
    ...p.steps.flatMap((s) => [s.label, s.work, s.why]),
    p.answer,
    p.wrong,
    p.right,
    p.rule,
    ...p.items.flatMap((i) => [i.question, i.answer]),
  ]
    .filter(Boolean)
    .join(" ");
}
