"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { LEARNER_EMAIL_DOMAIN, signInEmail } from "@/lib/learners/login";
import { createServerSupabase } from "@/lib/supabase/server";

const Credentials = z.object({
  email: z.email("Enter a valid email").max(254),
  password: z.string().min(8, "Use at least 8 characters").max(72),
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
  if (error) return { error: "Those sign-in details are incorrect." };
  redirect(safeNext(parsed.data.next));
}

export async function signUp(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = Credentials.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  if (parsed.data.email.toLowerCase().endsWith(`@${LEARNER_EMAIL_DOMAIN}`)) return { error: "Enter a valid email" };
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
  if (!data.session) return { info: "Check your email to confirm your account, then sign in." };
  redirect("/dashboard");
}
