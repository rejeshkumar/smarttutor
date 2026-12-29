import { describe, expect, it } from "vitest";
import { alertEmail, describeError, isControlFlow } from "@/lib/monitoring/report";

const req = { path: "/auth/callback?token_hash=secret&type=signup", method: "GET" };
const ctx = { routePath: "/auth/callback", routeType: "route" };

describe("server error reports", () => {
  it("drops the query string, which can hold sign-in tokens", () => {
    const r = describeError(new Error("boom"), req, ctx);
    expect(r.path).toBe("/auth/callback");
    expect(JSON.stringify(r)).not.toContain("secret");
    expect(r.message).toBe("boom");
  });

  it("keeps the digest so the error can be found in the logs", () => {
    const err = Object.assign(new Error("hidden"), { digest: "12345" });
    expect(describeError(err, req, ctx).digest).toBe("12345");
  });

  it("handles values that are not Errors", () => {
    expect(describeError("plain", req, ctx)).toMatchObject({ message: "plain", name: "string" });
  });

  it("ignores redirects and not-found, which are not faults", () => {
    expect(isControlFlow({ digest: "NEXT_REDIRECT;replace;/login;307;", message: "NEXT_REDIRECT" })).toBe(true);
    expect(isControlFlow({ digest: "NEXT_HTTP_ERROR_FALLBACK;404", message: "x" })).toBe(true);
    expect(isControlFlow({ digest: "98765", message: "fetch failed" })).toBe(false);
  });

  it("counts errors held back since the last email", () => {
    const r = describeError(new Error("boom"), req, ctx);
    expect(alertEmail(r, 0, "").text).not.toContain("more server error");
    expect(alertEmail(r, 4, "").text).toContain("4 more server error(s)");
    expect(alertEmail(r, 0, "").subject).toBe("SmartTutor error: /auth/callback (route)");
  });
});
