import { describe, expect, it } from "vitest";
import { buildToday, listHeading } from "@/lib/today/list";

const revision = (cards: number) => ({ cards, right: cards, xp: 0, xpCap: 50, seconds: 0, totalCards: cards });
const challenge = (answered: boolean, available = true) => ({ available, started: answered, answered, correct: answered ? true : null, xp: answered ? 25 : 0 });
const base = { pagesToday: 0, hasNextPage: true, revision: revision(0), cardsWaiting: true, challenge: challenge(false) };

describe("today's list", () => {
  it("starts with a revision set and the challenge", () => {
    const t = buildToday(base);
    expect(t.items.map((i) => [i.title, i.done])).toEqual([["Revise 10 cards", false], ["Daily challenge", false]]);
    expect(listHeading(t)).toBe("Then, if you have 6 minutes");
    expect(t.allDone).toBe(false);
  });

  it("is done when the page, the cards and the challenge are done", () => {
    const t = buildToday({ ...base, pagesToday: 1, revision: revision(10), challenge: challenge(true) });
    expect(t.allDone).toBe(true);
    expect(listHeading(t)).toBe("Done for today");
  });

  it("still waits for a page when only the extras are done", () => {
    const t = buildToday({ ...base, revision: revision(12), challenge: challenge(true) });
    expect(t.allDone).toBe(false);
    expect(listHeading(t)).toBe("Today");
    expect(buildToday({ ...base, hasNextPage: false, revision: revision(12), challenge: challenge(true) }).allDone).toBe(true);
  });

  it("shows a half-finished set, and counts running out of cards as done", () => {
    expect(buildToday({ ...base, revision: revision(4) }).items[0]).toMatchObject({ title: "Finish your revision cards", detail: "4 of 10 done", done: false });
    expect(buildToday({ ...base, revision: revision(4), cardsWaiting: false }).items[0]).toMatchObject({ title: "Revise 4 cards", done: true });
  });

  it("leaves out what isn't there for this class", () => {
    const t = buildToday({ ...base, cardsWaiting: false, challenge: challenge(false, false) });
    expect(t.items).toEqual([]);
    expect(t.allDone).toBe(false);
    expect(buildToday({ ...base, challenge: null }).items).toHaveLength(1);
  });

  it("uses the singular for one minute", () => {
    expect(listHeading(buildToday({ ...base, revision: revision(10) }))).toBe("Then, if you have 1 minute");
  });
});
