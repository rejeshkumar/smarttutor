import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Dark mode (app/globals.css) repaints white cards by class name. A white background behind a
// breakpoint or other variant needs its own dark rule there, or its text turns invisible.
const HANDLED = new Set(["bg-white", "sm:bg-white", "file:bg-white", "bg-white/95", "bg-white/80", "hover:bg-white/90", "bg-white/25",
  // Glass chips on the fixed violet/orange gradients of the motivation cards: no dark rule needed.
  "bg-white/15", "bg-white/20", "hover:bg-white/25",
  // Quick revision cards and their Home card sit on fixed gradients too; the "swipe up" button
  // (bg-white/90, hover:bg-white) uses a fixed dark text colour.
  "bg-white/10", "hover:bg-white/30", "bg-white/35", "bg-white/55", "bg-white/90", "hover:bg-white"]);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "animations" ? [] : files(path);
    return path.endsWith(".tsx") ? [path] : [];
  });
}

describe("dark mode", () => {
  it("has a dark rule for every white background class in use", () => {
    const used = new Set<string>();
    for (const file of [...files("app"), ...files("components")])
      for (const m of readFileSync(file, "utf8").matchAll(/[\w:/[\]-]*bg-white[\w/]*/g)) used.add(m[0]);
    expect([...used].filter((c) => !HANDLED.has(c))).toEqual([]);
  });

  it("never pairs a dark-mode tint with -950 text, which dark mode leaves dark", () => {
    // Dark mode turns -50 to -300 tints dark and -700 to -900 text light, but leaves -950 as is:
    // dark text on a dark tint (Tara's speech bubble on Home, 2026-12-11).
    const css = readFileSync("app/globals.css", "utf8");
    const remapped = new Set([...css.matchAll(/--color-(\w+)-900:/g)].map((m) => m[1]));
    const bad: string[] = [];
    for (const file of [...files("app"), ...files("components")]) {
      for (const m of readFileSync(file, "utf8").matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)) {
        const cls = m[1] ?? m[2] ?? "";
        for (const t of cls.matchAll(/(?:^|\s)text-(\w+)-950\b/g)) {
          if (remapped.has(t[1]) && new RegExp(`(?:^|\\s)bg-${t[1]}-(?:50|100|200|300)\\b`).test(cls)) bad.push(`${file}: ${cls}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
