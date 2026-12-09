import type { QuizReport, SectionQuizResult } from "@/lib/parent/quiz";
import type { ChildReport } from "@/lib/parent/report";

/** Something to say to the child tonight, built from their quick checks and learning days. */
export type TalkPoint = {
  kind: "praise" | "ask";
  /** What happened, e.g. "Got 3 of 3 on 7.2 Kinetic energy, first try." */
  what: string;
  /** A ready line the parent can say or ask. */
  say: string;
};

const sectionName = (s: Pick<SectionQuizResult, "sectionCode" | "sectionTitle">) =>
  [s.sectionCode, s.sectionTitle].filter(Boolean).join(" ") || "a section";

const topic = (s: Pick<SectionQuizResult, "sectionTitle">) => s.sectionTitle?.toLowerCase() ?? "it";

/**
 * At most one "praise" and one "ask about" point. Praise goes to effort over talent: a section
 * passed after several tries beats a first-try pass, then a perfect score, then steady days.
 * "Ask about" is the most recent section not passed yet. Pure, so it is unit-tested.
 */
export function talkingPoints(quiz: QuizReport, report: ChildReport): TalkPoint[] {
  const points: TalkPoint[] = [];
  const passed = quiz.sections.filter((s) => s.passed);
  const keptGoing = passed.find((s) => s.tries > 1);
  const perfect = passed.find((s) => s.bestScore === s.total);
  const activeDays = report.week.days.filter((d) => d.seconds > 0).length;

  if (keptGoing) {
    points.push({
      kind: "praise",
      what: `Passed ${sectionName(keptGoing)} after ${keptGoing.tries} tries.`,
      say: `"You didn't give up on ${topic(keptGoing)}. That's how hard things get easy."`,
    });
  } else if (perfect) {
    points.push({
      kind: "praise",
      what: `Got ${perfect.bestScore} of ${perfect.total} on ${sectionName(perfect)}${perfect.tries === 1 ? ", first try" : ""}.`,
      say: `"All right on ${topic(perfect)}! What was the trickiest question?"`,
    });
  } else if (activeDays >= 3) {
    points.push({
      kind: "praise",
      what: `Learned on ${activeDays} days this week.`,
      say: `"You've kept at it ${activeDays} days this week. Nice going."`,
    });
  }

  const stuck = quiz.sections.find((s) => !s.passed);
  if (stuck) {
    points.push({
      kind: "ask",
      what: `${sectionName(stuck)}: ${stuck.bestScore} of ${stuck.total} so far.`,
      say: `"Can you teach me ${topic(stuck)}? Show me with an example."`,
    });
  }
  return points;
}

/** "Up 12 min on last week", "Down 5 min on last week", "Same as last week", or null with no earlier data. */
export function weekChange(thisWeek: number, lastWeek: number | null): { text: string; up: boolean } | null {
  if (lastWeek == null || (lastWeek === 0 && thisWeek === 0)) return null;
  const diffMin = Math.round((thisWeek - lastWeek) / 60);
  if (diffMin === 0) return { text: "Same as last week", up: true };
  const abs = Math.abs(diffMin);
  const amount = abs >= 60 ? `${Math.floor(abs / 60)} h ${abs % 60 ? `${abs % 60} min` : ""}`.trim() : `${abs} min`;
  return { text: `${diffMin > 0 ? "Up" : "Down"} ${amount} on last week`, up: diffMin > 0 };
}
