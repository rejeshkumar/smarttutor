import { describe, expect, it } from "vitest";
import { pickTeachingPage } from "@/lib/lesson/teaching-page";

const pages = [
  { id: "p1", title: 'What "work" means in science', text: "Work is done only when a force makes something move." },
  { id: "p2", title: "Positive, negative and zero work", text: "Friction does negative work. Pushing a wall that does not move does zero work." },
  { id: "p3", title: "Measuring work: the joule", text: "Work is measured in joules. One joule is one newton times one metre. W = F × s." },
];

describe("pickTeachingPage", () => {
  it("matches the page that uses the question's words", () => {
    expect(pickTeachingPage("What is the unit of work? Joule. Work is measured in joules.", pages)).toBe("p3");
    expect(pickTeachingPage("Friction slows a rolling ball. The work done by friction is negative.", pages)).toBe("p2");
  });
  it("falls back to the first page when nothing matches", () => {
    expect(pickTeachingPage("Completely unrelated words here", pages)).toBe("p1");
  });
  it("returns null with no pages", () => {
    expect(pickTeachingPage("anything", [])).toBeNull();
  });
});
