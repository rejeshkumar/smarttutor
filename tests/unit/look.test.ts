import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AVATARS, THEMES, lookFrom, nextUnlock, unlocksAt } from "@/lib/look/catalogue";

const sql = readFileSync(new URL("../../supabase/migrations/20261211000026_avatars_themes.sql", import.meta.url), "utf8");
const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");

/** Reads "when 'fox' then 1" pairs out of public.look_unlock_level(). */
function sqlLevels(kind: "avatar" | "theme"): Record<string, number> {
  const fn = sql.slice(sql.indexOf("look_unlock_level"));
  const start = fn.indexOf(`when '${kind}' then case`);
  const block = fn.slice(start, fn.indexOf("end", start));
  return Object.fromEntries([...block.matchAll(/when '([a-z_]+)' then (\d+)/g)].map((m) => [m[1], Number(m[2])]));
}

describe("avatar and theme catalogue", () => {
  it("matches the unlock levels the database checks", () => {
    expect(sqlLevels("avatar")).toEqual(Object.fromEntries(AVATARS.map((a) => [a.key, a.level])));
    expect(sqlLevels("theme")).toEqual(Object.fromEntries(THEMES.map((t) => [t.key, t.level])));
  });

  it("gives every theme but Ocean a colour rule", () => {
    for (const t of THEMES.slice(1)) {
      expect(css).toContain(`[data-st-theme="${t.key}"]) { --st-accent: ${t.accent}; --st-deep: ${t.deep}; }`);
    }
  });

  it("starts everyone with some avatars and the Ocean theme", () => {
    expect(AVATARS.filter((a) => a.level === 1).length).toBeGreaterThanOrEqual(3);
    expect(THEMES[0]).toMatchObject({ key: "ocean", level: 1 });
  });

  it("falls back to the initial and Ocean for unknown picks", () => {
    expect(lookFrom(null)).toMatchObject({ avatar: null, theme: { key: "ocean" } });
    expect(lookFrom({ avatar: "gone", theme: "gone" })).toMatchObject({ avatar: null, theme: { key: "ocean" } });
    expect(lookFrom({ avatar: "lion", theme: "mint" }).avatar?.emoji).toBe("🦁");
  });

  it("says what a level opens and what comes next", () => {
    expect(unlocksAt(4).avatars.map((a) => a.key)).toEqual(["tiger", "octopus"]);
    expect(unlocksAt(4).themes.map((t) => t.key)).toEqual(["berry"]);
    expect(nextUnlock(3)).toEqual({ level: 4, names: ["Tiger", "Octopus", "Berry theme"] });
    expect(nextUnlock(10)).toBeNull();
  });
});
