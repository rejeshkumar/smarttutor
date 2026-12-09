import { describe, expect, it } from "vitest";
import { formatMinutes, parseRange, periodChange, rate } from "@/lib/admin/usage";

describe("usage helpers", () => {
  it("keeps the range to 7, 30 or 90 days", () => {
    expect(parseRange("7")).toBe(7);
    expect(parseRange("90")).toBe(90);
    expect(parseRange("365")).toBe(30);
    expect(parseRange(undefined)).toBe(30);
  });

  it("compares with the period before", () => {
    expect(periodChange(15, 10)).toBe("+50% vs previous");
    expect(periodChange(5, 10)).toBe("-50% vs previous");
    expect(periodChange(4, 4)).toBe("same as before");
    expect(periodChange(3, 0)).toBe("new");
    expect(periodChange(0, 0)).toBeNull();
  });

  it("formats rates and minutes", () => {
    expect(rate(2, 3)).toBe("67%");
    expect(rate(0, 0)).toBe("—");
    expect(formatMinutes(45 * 60)).toBe("45 min");
    expect(formatMinutes(200 * 60)).toBe("3 h 20 min");
    expect(formatMinutes(120 * 60)).toBe("2 h");
  });
});
