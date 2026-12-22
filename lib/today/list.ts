import type { ChallengeStatus } from "@/lib/motivation/load";
import type { RevisionToday } from "@/lib/revision/cards";

// Today's short list on Home: one page, one revision set, one challenge. It can be finished, and
// Home says so when it is. Pure, so it is unit-tested.

/** Cards in one revision set. The feed hands out this many at a time. */
export const REVISION_SET = 10;
const MINUTES = { revise: 5, challenge: 1 };

export type TodayItem = { key: "revise" | "challenge"; title: string; detail: string; href: string; done: boolean };

export type TodayList = {
  /** At least one lesson page finished today. */
  pageDone: boolean;
  items: TodayItem[];
  /** Everything on the list, the page included, is done. */
  allDone: boolean;
  /** Minutes the open items take. */
  minutesLeft: number;
};

export function buildToday(input: {
  /** Pages finished today, and whether any page is left to read. */
  pagesToday: number;
  hasNextPage: boolean;
  revision: RevisionToday | null;
  /** Is there a card to revise right now? */
  cardsWaiting: boolean;
  challenge: ChallengeStatus | null;
}): TodayList {
  const items: TodayItem[] = [];
  const cards = input.revision?.cards ?? 0;
  if (cards > 0 || input.cardsWaiting) {
    // A chapter just begun can have fewer cards than a full set: running out counts as done.
    const done = cards >= REVISION_SET || !input.cardsWaiting;
    items.push({
      key: "revise",
      title: cards > 0 && !done ? "Finish your revision cards" : `Revise ${done ? cards : REVISION_SET} cards`,
      detail: done ? "Done" : cards > 0 ? `${cards} of ${REVISION_SET} done` : "About 5 minutes",
      href: "/revise",
      done,
    });
  }
  const c = input.challenge;
  if (c && (c.available || c.answered)) {
    items.push({
      key: "challenge",
      title: "Daily challenge",
      detail: c.answered ? `Done · +${c.xp} XP` : c.started ? "Your clock is running" : "1 question, 60 seconds",
      href: "/challenge",
      done: c.answered,
    });
  }
  const pageDone = input.pagesToday > 0;
  return {
    pageDone,
    items,
    allDone: (pageDone || !input.hasNextPage) && items.every((i) => i.done) && (pageDone || items.length > 0),
    minutesLeft: items.filter((i) => !i.done).reduce((n, i) => n + MINUTES[i.key], 0),
  };
}

export function listHeading(t: TodayList): string {
  if (t.minutesLeft === 0) return t.allDone ? "Done for today" : "Today";
  return `Then, if you have ${t.minutesLeft} ${t.minutesLeft === 1 ? "minute" : "minutes"}`;
}
