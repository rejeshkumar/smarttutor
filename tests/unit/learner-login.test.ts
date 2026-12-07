import { describe, expect, it } from "vitest";
import { LearnerUsername, learnerEmail, signInEmail } from "@/lib/learners/login";

describe("learner sign-in", () => {
  it("maps a username to its login address", () => {
    expect(signInEmail(" Anika.R ")).toBe(learnerEmail("anika.r"));
  });
  it("keeps parent emails as they are", () => {
    expect(signInEmail("Parent@Example.com")).toBe("parent@example.com");
  });
  it("rejects bad input", () => {
    expect(signInEmail("a")).toBeNull();
    expect(signInEmail("not an email@")).toBeNull();
    expect(LearnerUsername.safeParse("-anika").success).toBe(false);
    expect(LearnerUsername.safeParse("ok_name-1").success).toBe(true);
  });
});
