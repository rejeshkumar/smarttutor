import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { noteSignInPlace } from "@/lib/places/sign-in";
import { createServerSupabase } from "@/lib/supabase/server";

const OTP_TYPES: EmailOtpType[] = ["signup", "recovery", "email", "email_change", "invite", "magiclink"];

/**
 * Landing route for links in Supabase auth emails (sign-up confirmation, password reset).
 * Accepts either a one-time `code` (default email templates; only works in the browser that
 * asked for the email) or a `token_hash` + `type` (works in any browser, if the email
 * templates link here with them). Sets the session cookie, then sends the user on.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = url.searchParams.get("next");
  const isRecovery = type === "recovery" || next === "/reset-password";
  const fallback = type === "recovery" ? "/reset-password" : "/dashboard";
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;

  const supabase = await createServerSupabase();
  if (tokenHash && type && OTP_TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) {
      await noteSignInPlace(supabase, request.headers);
      return NextResponse.redirect(new URL(safeNext, url.origin));
    }
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await noteSignInPlace(supabase, request.headers);
      return NextResponse.redirect(new URL(safeNext, url.origin));
    }
  }

  const login = new URL("/login", url.origin);
  login.searchParams.set("error", isRecovery ? "reset" : "confirm");
  return NextResponse.redirect(login);
}
