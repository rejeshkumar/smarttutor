"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signInErrorMessage } from "@/lib/auth/messages";
import { LEARNER_EMAIL_DOMAIN, signInEmail } from "@/lib/learners/login";
import { noteSignInPlace } from "@/lib/places/sign-in";
import { createServerSupabase } from "@/lib/supabase/server";

const Credentials = z.object({
  email: z.email("Enter a valid email").max(254),
  password: z.string().min(8, "Use at least 8 characters").max(72),
  confirmPassword: z.string().max(72),
  displayName: z.string().trim().max(80).optional(),
  next: z.string().optional(),
});

export type AuthState = { error?: string; info?: string };

function safeNext(next?: string) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

/** Public origin of this deployment, for links in confirmation emails. */
async function requestOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

const SignInInput = z.object({
  email: z.string().max(254),
  password: z.string().min(1, "Enter your password").max(72),
  next: z.string().optional(),
});

/** Parents sign in with their email; children with the username their parent made. */
export async function signIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = SignInInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  const email = signInEmail(parsed.data.email);
  if (!email) return { error: "Enter your email, or the username your parent made for you." };
  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password: parsed.data.password });
  if (error) {
    const isChildLogin = email.endsWith(`@${LEARNER_EMAIL_DOMAIN}`);
    return { error: signInErrorMessage(error.code, isChildLogin) };
  }
  await noteSignInPlace(supabase);
  redirect(safeNext(parsed.data.next));
}

export async function signUp(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = Credentials.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  if (parsed.data.email.toLowerCase().endsWith(`@${LEARNER_EMAIL_DOMAIN}`)) return { error: "Enter a valid email" };
  if (parsed.data.password !== parsed.data.confirmPassword) return { error: "The two passwords don't match." };
  const supabase = await createServerSupabase();
  const origin = await requestOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName || undefined },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });
  if (error) return { error: "Could not create the account. Try a different email." };
  if (!data.session) {
    return {
      info: "Check your email for a confirmation link and open it, then sign in here. If you already have an account, sign in or reset your password.",
    };
  }
  await noteSignInPlace(supabase);
  redirect("/dashboard");
}

const ResetInput = z.object({ email: z.email("Enter the email you signed up with").max(254) });

/** Emails a password-reset link. Always answers the same way, so it can't reveal who has an account. */
export async function requestPasswordReset(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = ResetInput.safeParse({ email: String(form.get("email") ?? "").trim().toLowerCase() });
  if (!parsed.success) {
    return { error: "Enter the email you signed up with. Children: ask your parent to reset your password." };
  }
  const email = parsed.data.email;
  if (email.endsWith(`@${LEARNER_EMAIL_DOMAIN}`)) return { error: "Enter a valid email" };
  const supabase = await createServerSupabase();
  const origin = await requestOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });
  if (error && (error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit")) {
    return { error: "Too many emails were sent just now. Wait a few minutes, then try again." };
  }
  return {
    info: "If that email has an account, a reset link is on its way. Open it on this device and browser to choose a new password.",
  };
}

const NewPassword = z
  .object({
    password: z.string().min(8, "Use at least 8 characters").max(72),
    confirmPassword: z.string().max(72),
  })
  .refine((v) => v.password === v.confirmPassword, { message: "The two passwords don't match." });

/** Sets a new password for the signed-in user (reached from a reset link). */
export async function setNewPassword(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = NewPassword.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "Your reset link has expired. Ask for a new one from the sign-in page." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error?.code === "same_password") return { error: "Choose a password you haven't used here before." };
  if (error?.code === "weak_password") return { error: "Choose a stronger password." };
  if (error) return { error: "Could not save the new password. Ask for a new reset link and try again." };
  redirect("/dashboard");
}
