// Friends, squads and the weekly league as the app uses them. Mirrors public.friends_home().

export type FriendsMode = "off" | "approve" | "on";

export type LeagueRow = {
  studentId: string;
  name: string;
  grade: string;
  me: boolean;
  points: number;
  xp: number;
  activeDays: number;
  level: number;
  cheered: boolean;
  place: number;
};

export type SquadMember = { studentId: string; name: string; me: boolean; joined: boolean; activeDays: number; today: boolean };

export type Squad = {
  id: string;
  name: string;
  goalDays: number;
  joined: boolean;
  invitedBy: string | null;
  streak: number;
  members: SquadMember[];
};

export type FriendsHome =
  | { on: false; consent: boolean; isParent: boolean }
  | {
      on: true;
      mode: FriendsMode;
      isParent: boolean;
      code: string;
      weekStart: string;
      league: LeagueRow[];
      lastWeek: { place: number; of: number; points: number } | null;
      friends: { friendshipId: string; studentId: string; name: string; grade: string }[];
      requests: { friendshipId: string; name: string; grade: string }[];
      pending: { friendshipId: string; name: string; grade: string; waiting: "friend" | "parent" }[];
      cheers: { name: string; cheer: Cheer; day: string }[];
      squads: Squad[];
    };

export const CHEERS = {
  clap: { emoji: "👏", label: "Well done" },
  fire: { emoji: "🔥", label: "You're on fire" },
  muscle: { emoji: "💪", label: "Keep going" },
  star: { emoji: "⭐", label: "Star learner" },
} as const;
export type Cheer = keyof typeof CHEERS;
export const CHEER_KEYS = Object.keys(CHEERS) as Cheer[];

type Raw = Record<string, unknown>;
const num = (v: unknown) => Number(v) || 0;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const arr = (v: unknown) => (Array.isArray(v) ? (v as Raw[]) : []);

/** Places with ties: 10, 10, 5 are 1st, 1st, 3rd. Rows come sorted by points. */
export function withPlaces<T extends { points: number }>(rows: T[]): (T & { place: number })[] {
  return rows.map((r) => ({ ...r, place: rows.findIndex((x) => x.points === r.points) + 1 }));
}

export function parseFriendsHome(raw: unknown): FriendsHome | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  if (r.on !== true) return { on: false, consent: r.consent === true, isParent: r.is_parent === true };
  const mode = r.mode === "approve" || r.mode === "on" ? r.mode : "on";
  const last = r.last_week as Raw | null;
  return {
    on: true,
    mode,
    isParent: r.is_parent === true,
    code: str(r.code),
    weekStart: str(r.week_start),
    league: withPlaces(
      arr(r.league)
        .map((l) => ({
          studentId: str(l.student_id),
          name: str(l.name),
          grade: str(l.grade),
          me: l.me === true,
          points: num(l.points),
          xp: num(l.xp),
          activeDays: num(l.active_days),
          level: Math.max(1, num(l.level)),
          cheered: l.cheered === true,
        }))
        .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name)),
    ),
    lastWeek: last ? { place: num(last.place), of: num(last.of), points: num(last.points) } : null,
    friends: arr(r.friends).map((f) => ({
      friendshipId: str(f.friendship_id),
      studentId: str(f.student_id),
      name: str(f.name),
      grade: str(f.grade),
    })),
    requests: arr(r.requests).map((f) => ({ friendshipId: str(f.friendship_id), name: str(f.name), grade: str(f.grade) })),
    pending: arr(r.pending).map((f) => ({
      friendshipId: str(f.friendship_id),
      name: str(f.name),
      grade: str(f.grade),
      waiting: f.waiting === "friend" ? "friend" : "parent",
    })),
    cheers: arr(r.cheers).flatMap((c) =>
      str(c.cheer) in CHEERS ? [{ name: str(c.name), cheer: str(c.cheer) as Cheer, day: str(c.day) }] : [],
    ),
    squads: arr(r.squads).map((s) => ({
      id: str(s.id),
      name: str(s.name),
      goalDays: num(s.goal_days) || 5,
      joined: s.joined === true,
      invitedBy: typeof s.invited_by === "string" ? s.invited_by : null,
      streak: num(s.streak),
      members: arr(s.members).map((m) => ({
        studentId: str(m.student_id),
        name: str(m.name),
        me: m.me === true,
        joined: m.joined === true,
        activeDays: num(m.active_days),
        today: m.today === true,
      })),
    })),
  };
}

/** "1st", "2nd", "3rd", "4th" ... */
export function ordinal(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${s}`;
}

/** Days left in the league week (Monday to Sunday), counting today. */
export function daysLeftInWeek(today: Date): number {
  const day = new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: "Asia/Kolkata" }).format(today);
  const idx = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(day);
  return idx < 0 ? 7 : 7 - idx;
}

/** A friendly line about the learner's place in this week's league. */
export function leagueLine(league: LeagueRow[], daysLeft: number): string {
  const me = league.find((l) => l.me);
  if (!me) return "";
  if (league.length < 2) return "Add a friend to start a league.";
  const left = daysLeft === 1 ? "Last day of the week" : `${daysLeft} days left`;
  if (me.place === 1) {
    const second = league.find((l) => !l.me);
    const gap = second ? me.points - second.points : 0;
    return gap > 0 ? `You're top by ${gap} points! ${left}.` : `It's a tie at the top! ${left}.`;
  }
  const ahead = league.filter((l) => l.points > me.points).at(-1);
  const gap = ahead ? ahead.points - me.points : 0;
  return `${gap} points to pass ${ahead?.name ?? "the next friend"}. ${left}.`;
}
