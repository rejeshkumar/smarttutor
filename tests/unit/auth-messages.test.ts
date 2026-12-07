import { describe, expect, it } from "vitest";
import { signInErrorMessage } from "@/lib/auth/messages";

describe("sign-in error messages", () => {
  it("tells an unconfirmed parent to confirm their email", () => {
    expect(signInErrorMessage("email_not_confirmed", false)).toMatch(/isn't confirmed/);
  });
  it("points parents with a wrong password to the reset link", () => {
    expect(signInErrorMessage("invalid_credentials", false)).toMatch(/Forgot your password/);
  });
  it("sends children to their parent", () => {
    expect(signInErrorMessage("invalid_credentials", true)).toMatch(/parent/);
  });
  it("never claims the details are wrong for unknown errors", () => {
    expect(signInErrorMessage(undefined, false)).not.toMatch(/match|incorrect/);
    expect(signInErrorMessage("unexpected_failure", false)).not.toMatch(/match|incorrect/);
  });
});
