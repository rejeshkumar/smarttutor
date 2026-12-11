// The badges a learner can earn. Keys match public.motivation_summary(), which hands them out
// (revise_50 comes from public.answer_revision_card()).

export type BadgeTone = "amber" | "orange" | "rose" | "violet" | "teal" | "blue" | "lime";

export type BadgeInfo = {
  key: string;
  name: string;
  /** How to earn it, written to the learner. */
  how: string;
  /** Shown on the badge: a short mark, like "7" or "XP". */
  mark: string;
  tone: BadgeTone;
};

export const BADGES: BadgeInfo[] = [
  { key: "first_page", name: "First step", how: "Finish your first page", mark: "1", tone: "blue" },
  { key: "streak_3", name: "On fire", how: "Learn 3 days in a row", mark: "3", tone: "orange" },
  { key: "streak_7", name: "Week warrior", how: "Learn 7 days in a row", mark: "7", tone: "orange" },
  { key: "streak_30", name: "Unstoppable", how: "Learn 30 days in a row", mark: "30", tone: "rose" },
  { key: "challenge_first", name: "Challenger", how: "Take your first daily challenge", mark: "60s", tone: "violet" },
  { key: "challenge_speed", name: "Lightning", how: "Get the daily challenge right in 10 seconds", mark: "10s", tone: "amber" },
  { key: "challenge_7", name: "Daily ace", how: "Get 7 daily challenges right", mark: "7✓", tone: "violet" },
  { key: "quick_check_perfect", name: "Sharp shooter", how: "Score 3 out of 3 in a quick check", mark: "3/3", tone: "teal" },
  { key: "quick_checks_10", name: "Check mate", how: "Pass 10 quick checks", mark: "10", tone: "teal" },
  { key: "chapter_done", name: "Chapter champ", how: "Finish every page of a chapter", mark: "Ch", tone: "lime" },
  { key: "chapters_3", name: "Bookworm", how: "Finish 3 whole chapters", mark: "3Ch", tone: "lime" },
  { key: "pages_50", name: "Page turner", how: "Finish 50 pages", mark: "50", tone: "blue" },
  { key: "test_ace", name: "Board ready", how: "Score 80% or more in a chapter test", mark: "80%", tone: "amber" },
  { key: "revise_50", name: "Swipe star", how: "Do 50 quick revision cards", mark: "50", tone: "amber" },
  { key: "level_5", name: "Scholar", how: "Reach level 5", mark: "L5", tone: "rose" },
  // Handed out by public.friends_home() in the friends migration.
  { key: "first_friend", name: "Study buddy", how: "Add your first friend", mark: "+1", tone: "blue" },
  { key: "squad_goal", name: "Team player", how: "Hit your squad's weekly goal together", mark: "Sq", tone: "teal" },
  { key: "league_first", name: "League champ", how: "Top your weekly league with 3 or more friends", mark: "#1", tone: "amber" },
];

const BY_KEY = new Map(BADGES.map((b) => [b.key, b]));

export function badgeInfo(key: string): BadgeInfo | undefined {
  return BY_KEY.get(key);
}

/** Gradient colours for a badge medal, light then dark. Fixed hex so share cards match the app. */
export const TONE_COLOURS: Record<BadgeTone, [string, string]> = {
  amber: ["#fcd34d", "#d97706"],
  orange: ["#fdba74", "#ea580c"],
  rose: ["#fda4af", "#e11d48"],
  violet: ["#c4b5fd", "#6b4cf6"],
  teal: ["#5eead4", "#0e9384"],
  blue: ["#93c5fd", "#3156f5"],
  lime: ["#bef264", "#4d7c0f"],
};
