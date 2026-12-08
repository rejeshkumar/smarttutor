import { describe, expect, it } from "vitest";
import { createLoginErrorMessage, LearnerUsername, learnerEmail, signInEmail } from "@/lib/learners/login";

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

describe("createLoginErrorMessage", () => {
  it("explains each kind of failure", () => {
    expect(createLoginErrorMessage({ code: "email_exists", status: 422, message: "A user with this email address has already been registered" })).toBe(
      "That username is taken. Try another.",
    );
    expect(createLoginErrorMessage({ code: "weak_password", status: 422, message: "Password is known to be weak" })).toMatch(/password was refused/);
    expect(createLoginErrorMessage({ status: 401, message: "Invalid API key" })).toMatch(/SUPABASE_SECRET_KEY/);
    expect(createLoginErrorMessage({ status: 0, message: "fetch failed" })).toMatch(/Couldn't reach/);
    expect(createLoginErrorMessage({ code: "unexpected_failure", status: 500, message: "Database error creating new user" })).toBe(
      "Could not create the login: Database error creating new user.",
    );
  });
});
