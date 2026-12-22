import { vi } from "vitest";
vi.mock("server-only", () => ({}));
import { describe, expect, it } from "vitest";
import { askInstructions } from "@/lib/ai/ask";
import { buddyLine, homeGreeting, quizReaction } from "@/lib/buddy/lines";
import { BUDDY_STYLES, buddyStyleFrom } from "@/lib/buddy/style";

describe("buddy style", () => {
  it("reads the style from learning preferences, English by default", () => {
    expect(buddyStyleFrom({ buddy_style: "hinglish" })).toBe("hinglish");
    expect(buddyStyleFrom({ buddy_style: "manglish", other: 1 })).toBe("manglish");
    expect(buddyStyleFrom({ buddy_style: "klingon" })).toBe("english");
    expect(buddyStyleFrom(null)).toBe("english");
    expect(buddyStyleFrom([])).toBe("english");
  });
});

describe("buddy lines", () => {
  it("has every moment in every style, with names filled in", () => {
    for (const style of BUDDY_STYLES) {
      const line = buddyLine("homeNew", style, { name: "Asha" });
      expect(line).toContain("Asha");
      expect(line).not.toMatch(/[{}]/);
    }
  });

  it("picks the same line for the same seed", () => {
    const a = buddyLine("homeDoneToday", "hinglish", { name: "Ravi", streak: 4 }, "2026-12-11");
    expect(buddyLine("homeDoneToday", "hinglish", { name: "Ravi", streak: 4 }, "2026-12-11")).toBe(a);
  });

  it("says the day is done in every style", () => {
    for (const style of BUDDY_STYLES) {
      const g = homeGreeting(style, { streak: 3, todayActive: true, xp: 90 }, "Asha Nair", "d", true);
      expect(g.text).toBe(buddyLine("homeAllDone", style, { name: "Asha" }));
    }
  });

  it("greets by first name and follows the streak", () => {
    expect(homeGreeting("english", null, "Asha Nair", "d").text).toContain("Asha");
    expect(homeGreeting("english", null, "Asha Nair", "d").text).not.toContain("Nair");
    expect(homeGreeting("english", { streak: 0, todayActive: false, xp: 0 }, "Asha", "d").mood).toBe("wave");
    const waiting = homeGreeting("english", { streak: 5, todayActive: false, xp: 200 }, "Asha", "d");
    expect(waiting.text).toContain("5-day streak");
    expect(homeGreeting("english", { streak: 5, todayActive: true, xp: 200 }, "Asha", "d").mood).toBe("cheer");
    // Never "1 days in a row"
    for (let i = 0; i < 30; i++) {
      const g = homeGreeting("english", { streak: 1, todayActive: true, xp: 20 }, "Asha", `2026-12-${i}`);
      expect(g.text).not.toMatch(/days in a row/);
    }
  });

  it("reacts to quick check results", () => {
    expect(quizReaction("english", { score: 3, total: 3, passed: true }, "x").mood).toBe("cheer");
    expect(quizReaction("english", { score: 2, total: 3, passed: true }, "x").mood).toBe("happy");
    expect(quizReaction("manglish", { score: 1, total: 3, passed: false }, "x").mood).toBe("oops");
  });
});

describe("Ask Tara instructions", () => {
  const chapter = {
    board: "CBSE",
    grade: "9",
    subject: "Science",
    textbook: "Exploration",
    chapterNumber: 8,
    chapterTitle: "Force and Laws of Motion",
  };
  const page = { sectionCode: "8.1", sectionTitle: "Force", title: "What is force?", text: "A push or pull is a force." };

  it("speaks as Tara in the chosen style and keeps science words in English", () => {
    expect(askInstructions(chapter, page, [])).toContain("You are Tara");
    expect(askInstructions(chapter, page, [], "english")).toContain("casual, friendly English");
    const hi = askInstructions(chapter, page, [], "hinglish");
    expect(hi).toContain("Hinglish");
    expect(hi).toContain("no Devanagari");
    expect(hi).toContain("science or maths term in English");
    const ml = askInstructions(chapter, page, [], "manglish");
    expect(ml).toContain("Manglish");
    expect(ml).toContain("no Malayalam script");
  });
});
