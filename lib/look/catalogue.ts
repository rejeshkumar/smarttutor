// Avatars and colour themes a learner unlocks as they level up. The unlock levels are mirrored in
// public.look_unlock_level() (migration 20261211000026_avatars_themes.sql), which refuses a pick
// the learner hasn't reached yet; tests/unit/look.test.ts keeps the two lists in step.

export type AvatarInfo = { key: string; name: string; emoji: string; level: number; from: string; to: string };
export type ThemeInfo = {
  key: string;
  name: string;
  level: number;
  /** Buttons and links (light mode). White text on it passes 4.5:1. */
  accent: string;
  /** Hover and strong text. */
  deep: string;
};

export const AVATARS: AvatarInfo[] = [
  { key: "fox", name: "Fox", emoji: "🦊", level: 1, from: "#fed7aa", to: "#fb923c" },
  { key: "panda", name: "Panda", emoji: "🐼", level: 1, from: "#e2e8f0", to: "#94a3b8" },
  { key: "cat", name: "Cat", emoji: "🐱", level: 1, from: "#fef08a", to: "#facc15" },
  { key: "puppy", name: "Puppy", emoji: "🐶", level: 1, from: "#fde68a", to: "#d97706" },
  { key: "penguin", name: "Penguin", emoji: "🐧", level: 2, from: "#bae6fd", to: "#38bdf8" },
  { key: "koala", name: "Koala", emoji: "🐨", level: 2, from: "#d1d5db", to: "#6b7280" },
  { key: "owl", name: "Owl", emoji: "🦉", level: 3, from: "#ddd6fe", to: "#8b5cf6" },
  { key: "dolphin", name: "Dolphin", emoji: "🐬", level: 3, from: "#a5f3fc", to: "#06b6d4" },
  { key: "tiger", name: "Tiger", emoji: "🐯", level: 4, from: "#fdba74", to: "#ea580c" },
  { key: "octopus", name: "Octopus", emoji: "🐙", level: 4, from: "#fbcfe8", to: "#ec4899" },
  { key: "lion", name: "Lion", emoji: "🦁", level: 5, from: "#fde047", to: "#f59e0b" },
  { key: "robot", name: "Robot", emoji: "🤖", level: 5, from: "#c7d2fe", to: "#6366f1" },
  { key: "unicorn", name: "Unicorn", emoji: "🦄", level: 6, from: "#f5d0fe", to: "#c084fc" },
  { key: "rocket", name: "Rocket", emoji: "🚀", level: 7, from: "#bfdbfe", to: "#1d4ed8" },
  { key: "dragon", name: "Dragon", emoji: "🐉", level: 8, from: "#bbf7d0", to: "#16a34a" },
  { key: "crown", name: "Royal", emoji: "👑", level: 10, from: "#fef3c7", to: "#d97706" },
];

export const THEMES: ThemeInfo[] = [
  { key: "ocean", name: "Ocean", level: 1, accent: "#2563eb", deep: "#1d4ed8" },
  { key: "mint", name: "Mint", level: 2, accent: "#0b7f60", deep: "#09664d" },
  { key: "sunset", name: "Sunset", level: 3, accent: "#c2410c", deep: "#9a3412" },
  { key: "berry", name: "Berry", level: 4, accent: "#c0185f", deep: "#9d174d" },
  { key: "galaxy", name: "Galaxy", level: 5, accent: "#7c3aed", deep: "#6d28d9" },
  { key: "forest", name: "Forest", level: 6, accent: "#287a3e", deep: "#1f6131" },
  { key: "gold", name: "Gold", level: 8, accent: "#a16207", deep: "#854d0e" },
];

export const DEFAULT_THEME = "ocean";

export type Look = { avatar: AvatarInfo | null; theme: ThemeInfo };

export function avatarInfo(key: string | null | undefined): AvatarInfo | null {
  return AVATARS.find((a) => a.key === key) ?? null;
}

export function themeInfo(key: string | null | undefined): ThemeInfo {
  return THEMES.find((t) => t.key === key) ?? THEMES[0];
}

/**
 * What the learner wears now. A saved pick the app no longer knows falls back to the default; a
 * pick above the learner's level (it can't be saved, but levels could in theory drop) is kept,
 * because taking an avatar away would feel unfair.
 */
export function lookFrom(row: { avatar?: string | null; theme?: string | null } | null | undefined): Look {
  return { avatar: avatarInfo(row?.avatar), theme: themeInfo(row?.theme) };
}

/** Avatars and themes that open up on reaching exactly this level, for the level-up moment. */
export function unlocksAt(level: number): { avatars: AvatarInfo[]; themes: ThemeInfo[] } {
  return { avatars: AVATARS.filter((a) => a.level === level), themes: THEMES.filter((t) => t.level === level) };
}

/** The next level that opens something, and what, so the picker can say "Level 4: Tiger, Berry". */
export function nextUnlock(level: number): { level: number; names: string[] } | null {
  const later = [...AVATARS, ...THEMES].map((x) => x.level).filter((l) => l > level);
  if (later.length === 0) return null;
  const at = Math.min(...later);
  const { avatars, themes } = unlocksAt(at);
  return { level: at, names: [...avatars.map((a) => a.name), ...themes.map((t) => `${t.name} theme`)] };
}
