import { describe, expect, it } from "vitest";
import { FACTS, STAGES, TARA_LINES, TIPS, WARM_UPS, progressAt, shuffled } from "@/lib/papers/waiting-fun";

describe("while the paper is being set", () => {
  it("every warm-up has four different options and a valid answer", () => {
    for (const w of WARM_UPS) {
      expect(w.options).toHaveLength(4);
      expect(new Set(w.options).size).toBe(4);
      expect(w.answer).toBeGreaterThanOrEqual(0);
      expect(w.answer).toBeLessThan(4);
      expect(w.why.length).toBeGreaterThan(10);
    }
  });

  it("has enough to fill a minute or two", () => {
    expect(WARM_UPS.length).toBeGreaterThanOrEqual(15);
    expect(FACTS.length).toBeGreaterThanOrEqual(10);
    expect(TIPS.length).toBeGreaterThanOrEqual(10);
    expect(TARA_LINES.length).toBeGreaterThanOrEqual(6);
  });

  it("checks a few answers by arithmetic", () => {
    const find = (q: string) => WARM_UPS.find((w) => w.q.startsWith(q))!;
    expect(find("99²").options[find("99²").answer]).toBe((99 ** 2).toLocaleString("en-IN"));
    expect(find("111 ×").options[find("111 ×").answer].replace(",", "")).toBe(String(111 * 111));
    expect(Number(find("1 + 2").options[find("1 + 2").answer])).toBe(55);
  });

  it("progress rises, slows down and never says 100%", () => {
    expect(progressAt(0)).toBe(0);
    expect(progressAt(10)).toBeLessThan(progressAt(30));
    expect(progressAt(30) - progressAt(10)).toBeGreaterThan(progressAt(90) - progressAt(70));
    expect(progressAt(600)).toBe(96);
  });

  it("stages are in time order and shuffling keeps every item", () => {
    expect(STAGES.map((s) => s.from)).toEqual([...STAGES.map((s) => s.from)].sort((a, b) => a - b));
    expect(shuffled(TIPS).sort()).toEqual([...TIPS].sort());
  });
});
