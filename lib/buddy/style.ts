// The study buddy: Tara, a small star who cheers the learner on and explains in a casual voice.
// The learner picks how Tara talks. The choice lives in students.learning_preferences.buddy_style,
// so no new table is needed.

export const BUDDY_NAME = "Tara";

export const BUDDY_STYLES = ["english", "hinglish", "manglish"] as const;
export type BuddyStyle = (typeof BUDDY_STYLES)[number];

export const STYLE_LABELS: Record<BuddyStyle, { label: string; hint: string }> = {
  english: { label: "English", hint: "Simple, friendly English" },
  hinglish: { label: "Hinglish", hint: "Hindi + English mix" },
  manglish: { label: "Malayalam mix", hint: "Malayalam + English, in English letters" },
};

export function isBuddyStyle(v: unknown): v is BuddyStyle {
  return typeof v === "string" && (BUDDY_STYLES as readonly string[]).includes(v);
}

/** Reads the buddy style from a student's learning_preferences JSON. English when unset. */
export function buddyStyleFrom(preferences: unknown): BuddyStyle {
  if (preferences && typeof preferences === "object" && !Array.isArray(preferences)) {
    const v = (preferences as Record<string, unknown>).buddy_style;
    if (isBuddyStyle(v)) return v;
  }
  return "english";
}
