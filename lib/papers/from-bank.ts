import type { FoundChapter } from "./bank";
import type { BankAr, BankCase, BankChapter, BankMcq, BankWritten } from "./bank/define";
import { slotKind, type BankCounts, type BankKind } from "./bank-fit";
import { ASSERTION_REASON_OPTIONS, type Slot } from "./blueprint";
import type { BoardPaper, PaperKey } from "./paper";

/**
 * Put a board-style paper together from the saved question bank: no AI, no waiting, no cost.
 * Each slot takes a question of its kind from its chapter. Questions the learner has had least
 * often come first, so papers only repeat once a chapter's questions have all been used.
 */

export type BankSource = FoundChapter & { id: string; number: number; group: string };

export function bankCounts(c: BankChapter): BankCounts {
  return { mcq: c.mcq.length, ar: c.ar.length, two: c.two.length, three: c.three.length, five: c.five.length, cases: c.cases.length };
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

type Picked<T> = { id: string; chapter: number; question: T };

/**
 * @param used how many times this learner has already had each question (by bank id)
 * @param level Class 10 Maths Basic takes the harder questions only after the direct ones
 * @returns null when the picked chapters don't have enough questions for the paper
 */
export function paperFromBank(
  slots: Slot[],
  sources: BankSource[],
  used: ReadonlyMap<string, number>,
  rand: () => number = Math.random,
  level: "standard" | "basic" | null = null,
): { paper: BoardPaper; key: PaperKey } | null {
  // Every chapter's questions of each kind, least used first and otherwise in random order.
  const decks = new Map<string, Picked<unknown>[]>();
  for (const s of sources) {
    for (const kind of ["mcq", "ar", "two", "three", "five", "cases"] as const) {
      const all = (s.bank[kind] as unknown[]).map((question, i) => ({ id: `${s.code}-${kind}-${i + 1}`, chapter: s.number, question }));
      // On a Basic paper a harder question counts as if it had been used once already.
      const harder = new Set((level === "basic" && kind !== "cases" ? (s.bank.stretch?.[kind] ?? []) : []).map((n) => `${s.code}-${kind}-${n}`));
      const turns = (id: string) => (used.get(id) ?? 0) + (harder.has(id) ? 1 : 0);
      decks.set(`${s.id}:${kind}`, shuffle(all, rand).sort((a, b) => turns(a.id) - turns(b.id)));
    }
  }
  const groupOf = new Map(sources.map((s) => [s.id, s.group]));
  const taken: string[] = [];
  /** The next question from the slot's chapter, or from another picked chapter of its group. */
  function take<T>(chapterId: string, kind: BankKind): Picked<T> | null {
    const others = sources.filter((s) => s.id !== chapterId && s.group === groupOf.get(chapterId));
    // When a chapter has run out, borrow from the one with the most left.
    others.sort((a, b) => decks.get(`${b.id}:${kind}`)!.length - decks.get(`${a.id}:${kind}`)!.length);
    for (const id of [chapterId, ...others.map((s) => s.id)]) {
      const next = decks.get(`${id}:${kind}`)?.shift();
      if (next) {
        taken.push(next.id);
        return next as Picked<T>;
      }
    }
    return null;
  }

  const paper: BoardPaper = { cases: [], items: [] };
  const key: PaperKey = {};
  for (const slot of slots) {
    const base = { number: slot.number, section: slot.section };
    const id = `q${slot.number}`;
    const kind = slotKind(slot);
    if (kind === "mcq") {
      const p = take<BankMcq>(slot.chapterId, kind);
      if (!p) return null;
      const options = shuffle(p.question.options, rand);
      paper.items.push({ ...base, id, part: null, kind: "mcq", marks: 1, chapter: p.chapter, prompt: p.question.prompt, options, or_prompt: null });
      key[id] = { correct_option: options.indexOf(p.question.options[0]), explanation: p.question.explanation };
    } else if (kind === "ar") {
      const p = take<BankAr>(slot.chapterId, kind);
      if (!p) return null;
      const prompt = `Assertion (A): ${p.question.assertion}\nReason (R): ${p.question.reason}`;
      paper.items.push({ ...base, id, part: null, kind: "assertion_reason", marks: 1, chapter: p.chapter, prompt, options: [...ASSERTION_REASON_OPTIONS], or_prompt: null });
      key[id] = { correct_option: p.question.correct, explanation: p.question.explanation };
    } else if (kind === "cases") {
      const p = take<BankCase>(slot.chapterId, kind);
      if (!p) return null;
      const c = p.question;
      paper.cases.push({ number: slot.number, title: c.title, stem: c.stem });
      for (const part of ["i", "ii", "iii"] as const) {
        const or = part === "iii" && slot.choice ? c.iiiOr : null;
        paper.items.push({
          ...base,
          id: `${id}${part}`,
          part,
          kind: "written",
          marks: part === "iii" ? 2 : 1,
          chapter: p.chapter,
          prompt: c[part].prompt,
          options: null,
          or_prompt: or?.prompt ?? null,
        });
        key[`${id}${part}`] = writtenKey(c[part], or);
      }
    } else {
      const p = take<BankWritten>(slot.chapterId, kind);
      const or = slot.choice ? take<BankWritten>(slot.chapterId, kind) : null;
      if (!p || (slot.choice && !or)) return null;
      paper.items.push({
        ...base,
        id,
        part: null,
        kind: "written",
        marks: slot.marks,
        chapter: p.chapter,
        prompt: p.question.prompt,
        options: null,
        or_prompt: or?.question.prompt ?? null,
      });
      key[id] = writtenKey(p.question, or?.question ?? null);
    }
  }
  return { paper: { ...paper, bank: taken }, key };
}

function writtenKey(q: BankWritten, or: BankWritten | null) {
  return { model_answer: q.answer, marking_points: q.points, or: or ? { model_answer: or.answer, marking_points: or.points } : null };
}

/** How many times each saved question is on the learner's earlier papers. */
export function countUsed(papers: Array<{ bank: unknown }>): Map<string, number> {
  const used = new Map<string, number>();
  for (const p of papers) {
    if (!Array.isArray(p.bank)) continue;
    for (const id of p.bank) if (typeof id === "string") used.set(id, (used.get(id) ?? 0) + 1);
  }
  return used;
}
