// XP and levels. Mirrors public.level_for_xp() in the motivation migration: level L starts at
// 50 * L * (L - 1) XP, so 0, 100, 300, 600, 1000 ... Each level asks for 100 XP more than the last.

export function levelStart(level: number): number {
  return 50 * level * (level - 1);
}

export function levelForXp(xp: number): number {
  return Math.max(1, Math.floor((1 + Math.sqrt(1 + 0.08 * Math.max(xp, 0))) / 2));
}

const TITLES = ["Rookie", "Explorer", "Learner", "Thinker", "Scholar", "Ace", "Genius", "Mastermind", "Legend"];

/** A fun name for a level. After Legend, legends get numbered: Legend II, Legend III ... */
export function levelTitle(level: number): string {
  if (level <= TITLES.length) return TITLES[Math.max(level, 1) - 1];
  const roman = ["II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  return `Legend ${roman[Math.min(level - TITLES.length - 1, roman.length - 1)]}`;
}

/** Where a learner is inside their level, for the progress bar. */
export function levelProgress(xp: number) {
  const level = levelForXp(xp);
  const start = levelStart(level);
  const next = levelStart(level + 1);
  return {
    level,
    title: levelTitle(level),
    intoLevel: xp - start,
    levelSize: next - start,
    toNext: next - xp,
    pct: Math.round(((xp - start) / (next - start)) * 100),
  };
}
