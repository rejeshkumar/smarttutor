import { describe, expect, it } from "vitest";
import { compareSectionCodes, sectionsOutOfOrder } from "@/lib/admin/section-order";

describe("section order", () => {
  it("sorts codes by number, not by text", () => {
    expect(["7.10", "7.2", "7.1", "7.1a"].sort(compareSectionCodes)).toEqual(["7.1", "7.1a", "7.2", "7.10"]);
  });
  it("spots sections out of order", () => {
    expect(sectionsOutOfOrder(["1.2", "1.1", "1.3"])).toBe(true);
    expect(sectionsOutOfOrder(["1.1", "1.2", "1.10"])).toBe(false);
    expect(sectionsOutOfOrder([])).toBe(false);
  });
});
