import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { daysLeftInWeek, leagueLine, ordinal, parseFriendsHome, withPlaces } from "@/lib/friends/home";
import { SQUAD_ADJECTIVES, SQUAD_NOUNS, squadIcon, squadNameOk } from "@/lib/friends/squads";

const raw = {
  on: true,
  mode: "approve",
  is_parent: false,
  code: "K7MQ2P",
  week_start: "2026-12-07",
  league: [
    { student_id: "b", name: "Bala", grade: "9", me: false, points: 40, xp: 20, active_days: 2, level: 2, cheered: true },
    { student_id: "a", name: "Asha", grade: "9", me: true, points: 70, xp: 40, active_days: 3, level: 3, cheered: false },
    { student_id: "c", name: "Chitra", grade: "10", me: false, points: 40, xp: 30, active_days: 1, level: 1, cheered: false },
  ],
  last_week: { place: 2, of: 3, points: 55 },
  friends: [{ friendship_id: "f1", student_id: "b", name: "Bala", grade: "9" }],
  requests: [],
  pending: [{ friendship_id: "f2", name: "Dev", grade: "9", waiting: "parent" }],
  cheers: [{ name: "Bala", cheer: "fire", day: "2026-12-11" }, { name: "X", cheer: "hello", day: "2026-12-11" }],
  squads: [{ id: "s1", name: "Brainy Tigers", goal_days: 4, joined: true, streak: 2, members: [{ student_id: "a", name: "Asha", me: true, joined: true, active_days: 3, today: true }] }],
};

describe("friends home", () => {
  it("parses the league sorted with shared places", () => {
    const f = parseFriendsHome(raw);
    expect(f?.on).toBe(true);
    if (!f?.on) return;
    expect(f.league.map((l) => [l.name, l.place])).toEqual([
      ["Asha", 1],
      ["Bala", 2],
      ["Chitra", 2],
    ]);
    expect(f.cheers).toHaveLength(1); // unknown cheers are dropped
    expect(f.squads[0].goalDays).toBe(4);
    expect(f.pending[0].waiting).toBe("parent");
  });

  it("reads Friends switched off", () => {
    expect(parseFriendsHome({ on: false, consent: true, is_parent: true })).toEqual({ on: false, consent: true, isParent: true });
    expect(parseFriendsHome(null)).toBeNull();
  });

  it("writes a league line", () => {
    const f = parseFriendsHome(raw);
    if (!f?.on) throw new Error("off");
    expect(leagueLine(f.league, 3)).toBe("You're top by 30 points! 3 days left.");
    const behind = withPlaces([
      { me: false, name: "Bala", points: 50 },
      { me: true, name: "Asha", points: 20 },
    ]) as never;
    expect(leagueLine(behind, 1)).toBe("30 points to pass Bala. Last day of the week.");
    expect(leagueLine(f.league.slice(0, 1), 3)).toBe("Add a friend to start a league.");
  });

  it("counts days left in an India week", () => {
    expect(daysLeftInWeek(new Date("2026-12-07T04:00:00Z"))).toBe(7); // Monday
    expect(daysLeftInWeek(new Date("2026-12-13T20:00:00Z"))).toBe(7); // already Monday in India
    expect(daysLeftInWeek(new Date("2026-12-13T10:00:00Z"))).toBe(1); // Sunday
  });

  it("writes ordinals", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22].map(ordinal)).toEqual(["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd"]);
  });
});

describe("squad names", () => {
  it("accepts only list words", () => {
    expect(squadNameOk("Brainy Tigers")).toBe(true);
    expect(squadNameOk("Stinky Tigers")).toBe(false);
    expect(squadNameOk("Brainy Tigers Rule")).toBe(false);
    expect(squadIcon("Cosmic Owls")).toBe("🦉");
  });

  it("matches the database word lists", () => {
    const sql = readFileSync("supabase/migrations/20261211000025_friends_squads_league.sql", "utf8");
    for (const w of [...SQUAD_ADJECTIVES, ...SQUAD_NOUNS]) expect(sql).toContain(`'${w}'`);
  });
});
