// Quick revision cards as the feed uses them. Mirrors public.next_revision_cards() and
// public.answer_revision_card().

export type CardChapter = { id: string; slug: string; number: number; title: string; subject: string };

type Base = { key: string; chapter: CardChapter; missedBefore: boolean; seenBefore: boolean };

export type RevisionCard =
  | (Base & { kind: "question"; prompt: string; options: string[] })
  | (Base & { kind: "flash"; term: string; meaning: string })
  | (Base & { kind: "word"; term: string; meaning: string; choices: string[] });

export type RevisionToday = { cards: number; right: number; xp: number; xpCap: number; seconds: number; totalCards: number };

export type CardResult = {
  correct: boolean;
  /** Question cards only. */
  correctOption: number | null;
  explanation: string | null;
  xp: number;
  today: RevisionToday | null;
};

/** Five minutes: the session goal. */
export const SESSION_SECONDS = 5 * 60;

type Raw = Record<string, unknown>;

const str = (v: unknown) => (typeof v === "string" ? v : "");

function parseChapter(raw: unknown): CardChapter {
  const c = (raw && typeof raw === "object" ? raw : {}) as Raw;
  return { id: str(c.id), slug: str(c.slug), number: Number(c.number) || 0, title: str(c.title), subject: str(c.subject) };
}

export function parseCards(raw: unknown): RevisionCard[] {
  if (!Array.isArray(raw)) return [];
  const out: RevisionCard[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const r = item as Raw;
    const base: Base = {
      key: str(r.key),
      chapter: parseChapter(r.chapter),
      missedBefore: r.missed_before === true,
      seenBefore: r.seen_before === true,
    };
    if (!base.key) continue;
    if (r.kind === "question") {
      const options = Array.isArray(r.options) ? r.options.map(String) : [];
      if (!str(r.prompt) || options.length < 2) continue;
      out.push({ ...base, kind: "question", prompt: str(r.prompt), options });
    } else if (r.kind === "word" && Array.isArray(r.choices) && r.choices.length >= 3) {
      out.push({ ...base, kind: "word", term: str(r.term), meaning: str(r.meaning), choices: r.choices.map(String) });
    } else if (str(r.term) && str(r.meaning)) {
      out.push({ ...base, kind: "flash", term: str(r.term), meaning: str(r.meaning) });
    }
  }
  return out;
}

export function parseToday(raw: unknown): RevisionToday | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  return {
    cards: Number(r.cards) || 0,
    right: Number(r.right) || 0,
    xp: Number(r.xp) || 0,
    xpCap: Number(r.xp_cap) || 50,
    seconds: Number(r.seconds) || 0,
    totalCards: Number(r.total_cards) || 0,
  };
}

export function parseResult(raw: unknown): CardResult | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  return {
    correct: r.correct === true,
    correctOption: typeof r.correct_option === "number" ? r.correct_option : null,
    explanation: typeof r.explanation === "string" && r.explanation.trim() ? r.explanation : null,
    xp: Number(r.xp) || 0,
    today: parseToday(r.today),
  };
}

/** A friendly line for the end of a set: "8 of 10 right". */
export function setLine(right: number, total: number): string {
  if (total === 0) return "Swipe through a few cards to warm up.";
  const pct = right / total;
  if (pct === 1) return `Perfect! All ${total} right.`;
  if (pct >= 0.7) return `${right} of ${total} right. Great work!`;
  if (pct >= 0.4) return `${right} of ${total} right. The ones you missed will come back soon.`;
  return `${right} of ${total} right. Keep going: missed cards come back first next time.`;
}

/** Colours for a card by subject, matching the subject tabs (Science teal, Maths violet). */
export function cardTheme(subject: string, kind: RevisionCard["kind"]): string {
  if (kind === "flash") return "from-[#c2410c] via-[#be3a1a] to-[#be123c]";
  if (kind === "word") return "from-[#0369a1] via-[#1d4ed8] to-[#4338ca]";
  const s = subject.toLowerCase();
  if (s.includes("math")) return "from-[#6d28d9] via-[#5b21b6] to-[#3730a3]";
  if (s.includes("science")) return "from-[#0f766e] via-[#0d6d72] to-[#155e75]";
  return "from-brand-600 via-indigo-600 to-indigo-800";
}
