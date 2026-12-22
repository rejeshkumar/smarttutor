import { describe, expect, it } from "vitest";
import { isLocked, missMessage, pinOk, pinTooEasy, readGate, safeNext } from "@/lib/parent/pin";

describe("parent PIN", () => {
  it("locks only when a PIN is set and it isn't open", () => {
    expect(isLocked(readGate({ has_pin: true, open: false }))).toBe(true);
    expect(isLocked(readGate({ has_pin: true, open: true }))).toBe(false);
    expect(isLocked(readGate({ has_pin: false, open: false }))).toBe(false);
  });

  it("wants 4 numbers that aren't the first guess", () => {
    expect(["1234", "0000", "12a4", "123", "12345"].map(pinOk)).toEqual([true, true, false, false, false]);
    expect(["1234", "4321", "0000", "6789"].map(pinTooEasy)).toEqual([true, true, true, true]);
    expect(["4827", "1235", "1122"].map(pinTooEasy)).toEqual([false, false, false]);
  });

  it("goes back only to parent pages", () => {
    const child = "/parent?child=10000000-0000-4000-8000-000000000001";
    expect(["/parent", "/parent/settings", "/parent/consent", child].map(safeNext)).toEqual(["/parent", "/parent/settings", "/parent/consent", child]);
    for (const bad of ["https://evil.example", "//evil.example", "/parent/../admin", "/parent/unlock", "/dashboard", null, undefined])
      expect(safeNext(bad)).toBe("/parent");
  });

  it("says how many tries are left", () => {
    expect(missMessage("wrong_pin", 1)).toBe("That PIN isn't right. 1 try left.");
    expect(missMessage("wrong_password", 3)).toContain("3 tries left");
    expect(missMessage("locked", null)).toContain("15 minutes");
  });
});
