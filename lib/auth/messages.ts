/**
 * Plain-language messages for Supabase Auth errors on the sign-in page.
 * Supabase returns "invalid_credentials" both for a wrong password and for an email
 * with no account, so the message must not say which one it was.
 */
export function signInErrorMessage(code: string | undefined, isChildLogin: boolean): string {
  switch (code) {
    case "email_not_confirmed":
      return "Your email isn't confirmed yet. Open the confirmation link we emailed you, then sign in. Check your spam folder if you can't find it.";
    case "invalid_credentials":
      return isChildLogin
        ? "That username and password don't match. Check them with your parent."
        : "That email and password don't match. Check for typos, or use \"Forgot your password?\" below to set a new one.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Wait a few minutes, then try again.";
    case "user_banned":
      return "This account is paused. Contact SmartTutor for help.";
    default:
      return "We couldn't sign you in just now. Try again in a moment.";
  }
}
