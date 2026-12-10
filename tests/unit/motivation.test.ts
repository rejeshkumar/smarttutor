import { describe, expect, it } from "vitest";
import { renderWeeklyEmail } from "@/lib/email/weekly";
import { BADGES, TONE_COLOURS } from "@/lib/motivation/badges";
import { classLine, parseChallenge } from "@/lib/motivation/challenge";
import { levelForXp, levelProgress, levelStart, levelTitle } from "@/lib/motivation/levels";
import { celebration, lockedBadges, parseMotivation, starOfWeek, streakLine } from "@/lib/motivation/summary";
import type { ChildReport } from "@/lib/parent/report";

const raw = {
  xp: 340,
  xp_week: 120,
  level: 3,
  seen_level: 2,
  streak: 4,
  best_streak: 6,
  today_active: false,
  active_days_week: 4,
  freeze_ready: true,
  frozen_on: null,
  pages: 20,
  quick_checks: 3,
  chapters_done: 0,
  badges: [
    { badge: "first_page", earned_at: "2026-11-20T10:00:00Z", new: false },
    { badge: "streak_3", earned_at: "2026-12-09T10:00:00Z", new: true },
    { badge: "retired_badge", earned_at: "2026-12-09T10:00:00Z", new: true },
  ],
};

describe("levels", () => {
  it("match the database's level_for_xp", () => {
    expect([0, 99, 100, 299, 300, 600, 999, 1000].map(levelForXp)).toEqual([1, 1, 2, 2, 3, 4, 4, 5]);
    expect(levelStart(5)).toBe(1000);
  });
  it("show progress inside a level", () => {
    expect(levelProgress(150)).toMatchObject({ level: 2, intoLevel: 50, levelSize: 200, toNext: 150, pct: 25 });
  });
  it("have names, then numbered legends", () => {
    expect(levelTitle(1)).toBe("Rookie");
    expect(levelTitle(9)).toBe("Legend");
    expect(levelTitle(10)).toBe("Legend II");
  });
});

describe("badges", () => {
  it("have unique keys and known colours", () => {
    expect(new Set(BADGES.map((b) => b.key)).size).toBe(BADGES.length);
    for (const b of BADGES) expect(TONE_COLOURS[b.tone]).toBeDefined();
  });
});

describe("motivation summary", () => {
  const m = parseMotivation(raw)!;
  it("parses and drops unknown badges", () => {
    expect(m.badges.map((b) => b.badge.key)).toEqual(["first_page", "streak_3"]);
    expect(parseMotivation(null)).toBeNull();
  });
  it("celebrates a new level and new badges once", () => {
    expect(celebration(m)).toEqual({ levelUp: 3, badges: [expect.objectContaining({ key: "streak_3" })] });
    expect(celebration({ ...m, seenLevel: 3, badges: m.badges.map((b) => ({ ...b, isNew: false })) })).toBeNull();
  });
  it("lists badges still to earn", () => {
    expect(lockedBadges(m).some((b) => b.key === "first_page")).toBe(false);
  });
  it("nudges when today isn't done yet", () => {
    expect(streakLine(m)).toContain("learn for a minute today");
    expect(streakLine({ ...m, streak: 0 })).toContain("start a streak");
  });
  it("picks a star of the week with reasons", () => {
    const reasons = starOfWeek(m, new Date("2026-12-10T12:00:00Z"))!;
    expect(reasons).toContain("a 4-day learning streak");
    expect(reasons).toContain("the On fire badge");
    expect(starOfWeek({ ...m, activeDaysWeek: 1, xpWeek: 10, badges: [] }, new Date("2026-12-10T12:00:00Z"))).toBeNull();
  });
});

describe("daily challenge", () => {
  const base = {
    available: true,
    day: "2026-12-10",
    question: { id: "q", prompt: "Unit of work?", options: ["joule", "newton"] },
    chapter: { number: 10, title: "Work", subject: "Science" },
    started_at: "2026-12-10T10:00:00Z",
    now: "2026-12-10T10:00:20Z",
    limit_seconds: 60,
    result: null,
  };
  it("works out the time left from the server clock", () => {
    expect(parseChallenge(base)?.secondsLeft).toBe(40);
    expect(parseChallenge({ ...base, now: "2026-12-10T10:05:00Z" })?.secondsLeft).toBe(0);
    expect(parseChallenge({ available: false })).toBeNull();
  });
  it("describes how the class did", () => {
    const r = { chosenOption: 0, correct: true, correctOption: 0, explanation: null, seconds: 8, xp: 30, classAnswered: 1, classRight: 1 };
    expect(classLine(r)).toContain("first in your class");
    expect(classLine({ ...r, classAnswered: 8, classRight: 6 })).toBe("75% of your class got it right (8 played so far).");
  });
});

describe("weekly email star of the week", () => {
  const report: ChildReport = {
    lastActiveAt: null,
    totalSeconds: 600,
    pagesDone: 2,
    pagesTotal: 10,
    week: { seconds: 600, pagesCompleted: 2, days: [] },
    subjects: [],
    recent: [],
  };
  it("shows the star box with reasons", () => {
    const email = renderWeeklyEmail({
      parentName: "Priya",
      children: [{ name: "Anika Rao", grade: "9", report, star: ["a 5-day learning streak", "320 XP this week"], streak: 5 }],
      siteUrl: "s",
      unsubscribeUrl: "u",
      now: new Date(),
    });
    expect(email.html).toContain("Star of the week");
    expect(email.html).toContain("Well done, Anika!");
    expect(email.html).toContain("A 5-day learning streak and 320 XP this week.");
    expect(email.text).toContain("Star of the week: Anika! a 5-day learning streak and 320 XP this week.");
  });
  it("shows just the streak otherwise", () => {
    const email = renderWeeklyEmail({ parentName: "P", children: [{ name: "Anika", grade: "9", report, star: null, streak: 3 }], siteUrl: "s", unsubscribeUrl: "u", now: new Date() });
    expect(email.html).not.toContain("Star of the week");
    expect(email.html).toContain("3-day learning streak");
  });
});
