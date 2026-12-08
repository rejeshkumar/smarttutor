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

/** Turn a Supabase Auth error into something a parent can act on. */
export function createLoginErrorMessage(error: { code?: string; status?: number; message?: string } | null): string {
  const text = `${error?.code ?? ""} ${error?.message ?? ""}`;
  if (/already|exists|registered/i.test(text)) return "That username is taken. Try another.";
  if (/weak_password|password/i.test(text)) return `The password was refused: ${error?.message}. Try a longer one with letters and numbers.`;
  if (error?.status === 401 || error?.status === 403 || /api key|jwt|not_admin|unauthori[sz]ed/i.test(text)) {
    return "The server's Supabase secret key was refused. Check SUPABASE_SECRET_KEY in Vercel.";
  }
  if (!error?.status || /fetch|network/i.test(text)) return "Couldn't reach the login service. Wait a moment and try again.";
  return `Could not create the login: ${error?.message ?? "unknown error"}.`;
}
