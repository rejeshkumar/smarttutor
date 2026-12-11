import { badgeInfo, BADGES, type BadgeInfo } from "./badges";
import { levelProgress } from "./levels";

/** What public.motivation_summary() returns, as the app uses it. */
export type Motivation = {
  xp: number;
  xpWeek: number;
  level: number;
  seenLevel: number;
  streak: number;
  bestStreak: number;
  todayActive: boolean;
  activeDaysWeek: number;
  freezeReady: boolean;
  frozenOn: string | null;
  pages: number;
  quickChecks: number;
  chaptersDone: number;
  badges: { badge: BadgeInfo; earnedAt: string; isNew: boolean }[];
};

type Raw = Record<string, unknown>;
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);

/** Reads the function's JSON. Badges this app version doesn't know are left out. */
export function parseMotivation(raw: unknown): Motivation | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  const badges = Array.isArray(r.badges) ? (r.badges as Raw[]) : [];
  return {
    xp: num(r.xp),
    xpWeek: num(r.xp_week),
    level: Math.max(1, num(r.level)),
    seenLevel: Math.max(1, num(r.seen_level)),
    streak: num(r.streak),
    bestStreak: num(r.best_streak),
    todayActive: r.today_active === true,
    activeDaysWeek: num(r.active_days_week),
    freezeReady: r.freeze_ready === true,
    frozenOn: typeof r.frozen_on === "string" ? r.frozen_on : null,
    pages: num(r.pages),
    quickChecks: num(r.quick_checks),
    chaptersDone: num(r.chapters_done),
    badges: badges.flatMap((b) => {
      const info = badgeInfo(String(b.badge));
      return info ? [{ badge: info, earnedAt: String(b.earned_at), isNew: b.new === true }] : [];
    }),
  };
}

/** What to celebrate once: a new level, new badges, or nothing. */
export function celebration(m: Motivation): { levelUp: number | null; badges: BadgeInfo[] } | null {
  const levelUp = m.level > m.seenLevel ? m.level : null;
  const badges = m.badges.filter((b) => b.isNew).map((b) => b.badge);
  return levelUp || badges.length ? { levelUp, badges } : null;
}

/** Badges not earned yet, in catalogue order, for the "up next" row. */
export function lockedBadges(m: Motivation): BadgeInfo[] {
  const have = new Set(m.badges.map((b) => b.badge.key));
  return BADGES.filter((b) => !have.has(b.key));
}

/** One line under the streak flame. */
export function streakLine(m: Motivation): string {
  if (m.streak === 0) return "Learn for a minute today to start a streak.";
  if (!m.todayActive) return `Keep it alive: learn for a minute today or take the daily challenge.`;
  if (m.streak >= m.bestStreak && m.streak > 1) return "Your best streak yet. Come back tomorrow!";
  return "Done for today. See you tomorrow!";
}

/**
 * Star of the week for the parent email: a learner who showed up on 4 of the last 7 days, earned
 * 300 XP or picked up a badge this week. Returns the reasons to praise, or null.
 */
export function starOfWeek(m: Motivation, now: Date): string[] | null {
  const weekAgo = now.getTime() - 7 * 86_400_000;
  const newBadges = m.badges.filter((b) => Date.parse(b.earnedAt) >= weekAgo).map((b) => b.badge.name);
  const qualifies = m.activeDaysWeek >= 4 || m.xpWeek >= 300 || newBadges.length > 0;
  if (!qualifies) return null;
  const reasons: string[] = [];
  if (m.streak >= 2) reasons.push(`a ${m.streak}-day learning streak`);
  else if (m.activeDaysWeek > 0) reasons.push(`learned on ${m.activeDaysWeek} ${m.activeDaysWeek === 1 ? "day" : "days"}`);
  if (m.xpWeek > 0) reasons.push(`${m.xpWeek} XP this week`);
  if (newBadges.length === 1) reasons.push(`the ${newBadges[0]} badge`);
  else if (newBadges.length > 1) reasons.push(`${newBadges.length} new badges (${newBadges.join(" and ")})`);
  reasons.push(`level ${m.level}, ${levelProgress(m.xp).title}`);
  return reasons;
}
