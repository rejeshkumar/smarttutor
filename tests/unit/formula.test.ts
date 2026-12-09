import { describe, expect, it } from "vitest";
import { parseFormula } from "@/lib/lesson/formula";

describe("parseFormula", () => {
  it("labels each symbol from a 'where' clause", () => {
    expect(parseFormula("W = F × s, where W is work, F is force, s is displacement")).toEqual({
      equation: "W = F × s",
      symbols: [
        { symbol: "W", meaning: "work" },
        { symbol: "F", meaning: "force" },
        { symbol: "s", meaning: "displacement" },
      ],
      note: null,
    });
  });
  it("handles 'and' and units", () => {
    expect(parseFormula("KE = ½ m v², where m is the mass in kg and v is the speed in m/s.").symbols).toEqual([
      { symbol: "m", meaning: "mass in kg" },
      { symbol: "v", meaning: "speed in m/s" },
    ]);
  });
  it("keeps a bracketed note apart from the equation", () => {
    expect(parseFormula("W = F × s (force along the displacement)")).toEqual({
      equation: "W = F × s",
      symbols: [],
      note: "force along the displacement",
    });
  });
  it("keeps an unparseable 'where' clause as a note", () => {
    expect(parseFormula("P = W / t, where the time is measured in seconds")).toEqual({
      equation: "P = W / t",
      symbols: [],
      note: "where the time is measured in seconds",
    });
  });
  it("leaves a plain formula alone", () => {
    expect(parseFormula("MA (fixed pulley) = 1")).toEqual({ equation: "MA (fixed pulley) = 1", symbols: [], note: null });
  });
});
