import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { mayUse } from "@/lib/billing/access";

describe("paid feature switches", () => {
  it("lets everyone use a free feature", () => {
    expect(mayUse({ mode: "free", freeAllowance: 0 }, false, 100)).toBe(true);
  });
  it("lets paid families use a paid feature without limit", () => {
    expect(mayUse({ mode: "paid", freeAllowance: 0 }, true, 100)).toBe(true);
  });
  it("gives free families their free taste, then stops", () => {
    const rule = { mode: "paid" as const, freeAllowance: 3 };
    expect(mayUse(rule, false, 2)).toBe(true);
    expect(mayUse(rule, false, 3)).toBe(false);
    expect(mayUse({ mode: "paid", freeAllowance: 0 }, false, 0)).toBe(false);
  });
});
