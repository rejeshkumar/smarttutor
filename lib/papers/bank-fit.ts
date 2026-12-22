/**
 * Whether the saved question bank has enough questions for a paper. Pure code with no questions or
 * answers in it, so the paper maker can use it in the browser.
 */
import type { Slot } from "./blueprint";

export type BankKind = "mcq" | "ar" | "two" | "three" | "five" | "cases";
/** How many questions of each kind a chapter has. */
export type BankCounts = Record<BankKind, number>;

export function slotKind(slot: Pick<Slot, "kind" | "marks">): BankKind {
  if (slot.kind === "mcq") return "mcq";
  if (slot.kind === "assertion_reason") return "ar";
  if (slot.kind === "case_study") return "cases";
  return slot.marks <= 2 ? "two" : slot.marks === 3 ? "three" : "five";
}

/** Questions a slot uses: an internal choice (OR) needs two, except in a case study, which has its own. */
export function slotNeeds(slot: Pick<Slot, "kind" | "choice">): number {
  return slot.kind === "written" && slot.choice ? 2 : 1;
}

export type BankChapterCounts = { id: string; /** Chapters that can stand in for each other (the whole book in Maths, one subject in Science). */ group: string; counts: BankCounts };

/** True when the chapters' saved questions can fill every slot without using one twice. */
export function bankFits(slots: Slot[], chapters: BankChapterCounts[]): boolean {
  const left = new Map<string, number>();
  for (const c of chapters) {
    for (const [kind, n] of Object.entries(c.counts)) left.set(`${c.group}:${kind}`, (left.get(`${c.group}:${kind}`) ?? 0) + n);
  }
  const groupOf = new Map(chapters.map((c) => [c.id, c.group]));
  for (const slot of slots) {
    const at = `${groupOf.get(slot.chapterId)}:${slotKind(slot)}`;
    const n = (left.get(at) ?? 0) - slotNeeds(slot);
    if (n < 0) return false;
    left.set(at, n);
  }
  return slots.length > 0;
}
