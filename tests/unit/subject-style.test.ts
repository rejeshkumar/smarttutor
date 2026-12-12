import { describe, expect, it } from "vitest";
import { isMathsSubject, looksLikeTheoryQuestion } from "@/lib/exam/subject-style";

describe("isMathsSubject", () => {
  it("spots Maths subjects", () => {
    expect(isMathsSubject("Mathematics")).toBe(true);
    expect(isMathsSubject("Maths")).toBe(true);
    expect(isMathsSubject("Ganita Manjari")).toBe(true);
    expect(isMathsSubject("Science")).toBe(false);
  });
});

describe("looksLikeTheoryQuestion", () => {
  it.each([
    "Define a rational number.",
    "Define a polynomial and give an example.",
    "What is meant by the degree of a polynomial?",
    "Explain the difference between an axiom and a theorem.",
    "State Euclid's fifth postulate.",
    "What are irrational numbers? Give two examples.",
    "Describe how the number line represents real numbers.",
    "Who introduced the Cartesian plane?",
    "(a) Define a linear equation in two variables.",
  ])("flags theory: %s", (q) => expect(looksLikeTheoryQuestion(q)).toBe(true));

  it.each([
    "Find the value of k if x = 2 is a root of x² + kx - 6 = 0.",
    "Prove that the angles opposite to equal sides of a triangle are equal.",
    "Show that 0.3333... can be written in the form p/q.",
    "Explain why √2 + 3 is irrational.",
    "A shopkeeper sells pens at ₹12 each and notebooks at ₹40 each. Write a linear equation for a bill of ₹200.",
    "Simplify (3 + √5)(3 - √5).",
    "In triangle ABC, AB = AC and ∠B = 50°. Find ∠A.",
    "State whether 7/8 is a terminating decimal and give the reason.",
  ])("keeps problems: %s", (q) => expect(looksLikeTheoryQuestion(q)).toBe(false));
});
