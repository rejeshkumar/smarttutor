// The daily challenge as the screen uses it. Mirrors public.daily_challenge_view().

export type ChallengeView = {
  day: string;
  question: { id: string; prompt: string; options: string[] };
  chapter: { number: number; title: string; subject: string };
  /** Seconds left on the clock when the server answered, 0 when it ran out. */
  secondsLeft: number;
  limitSeconds: number;
  result: {
    chosenOption: number | null;
    correct: boolean;
    correctOption: number;
    explanation: string | null;
    seconds: number;
    xp: number;
    classAnswered: number;
    classRight: number;
  } | null;
};

type Raw = Record<string, unknown>;

export function parseChallenge(raw: unknown): ChallengeView | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  if (r.available !== true || !r.question) return null;
  const q = r.question as Raw;
  const c = (r.chapter ?? {}) as Raw;
  const limit = Number(r.limit_seconds) || 60;
  const elapsed = (Date.parse(String(r.now)) - Date.parse(String(r.started_at))) / 1000;
  const res = r.result as Raw | null;
  return {
    day: String(r.day),
    question: { id: String(q.id), prompt: String(q.prompt), options: Array.isArray(q.options) ? q.options.map(String) : [] },
    chapter: { number: Number(c.number) || 0, title: String(c.title ?? ""), subject: String(c.subject ?? "") },
    secondsLeft: Math.max(0, Math.min(limit, limit - (Number.isFinite(elapsed) ? elapsed : 0))),
    limitSeconds: limit,
    result: res
      ? {
          chosenOption: typeof res.chosen_option === "number" ? res.chosen_option : null,
          correct: res.correct === true,
          correctOption: Number(res.correct_option),
          explanation: typeof res.explanation === "string" ? res.explanation : null,
          seconds: Number(res.seconds) || 0,
          xp: Number(res.xp) || 0,
          classAnswered: Number(res.class_answered) || 0,
          classRight: Number(res.class_right) || 0,
        }
      : null,
  };
}

/** "7 of 12 in your class got it right", or a first-player line. */
export function classLine(r: NonNullable<ChallengeView["result"]>): string {
  if (r.classAnswered <= 1) return "You're the first in your class to play today!";
  const pct = Math.round((r.classRight / r.classAnswered) * 100);
  return `${pct}% of your class got it right (${r.classAnswered} played so far).`;
}
