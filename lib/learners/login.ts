import { z } from "zod";

/**
 * Children sign in with a username, not an email. Behind the scenes each child login is
 * an auth user with this made-up address, which never receives mail.
 */
export const LEARNER_EMAIL_DOMAIN = "learners.smarttutor.invalid";

export const LearnerUsername = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9._-]{2,29}$/, "Use 3 to 30 letters or numbers (dots, dashes and underscores are fine)");

export const LearnerPassword = z.string().min(8, "Use at least 8 characters").max(72);

export function learnerEmail(username: string) {
  return `${username}@${LEARNER_EMAIL_DOMAIN}`;
}

/** What a person typed in the sign-in box: an email for parents, a username for children. */
export function signInEmail(identifier: string): string | null {
  const value = identifier.trim().toLowerCase();
  if (value.includes("@")) return z.email().safeParse(value).success ? value : null;
  const username = LearnerUsername.safeParse(value);
  return username.success ? learnerEmail(username.data) : null;
}
