import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

const sendEmail = vi.fn(async (m: { to: string; subject: string; text: string }) => ({ ok: true as const, to: m.to }));
vi.mock("@/lib/email/resend", () => ({ emailConfigured: () => true, sendEmail: (m: never) => sendEmail(m) }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminSupabase: () => null }));

describe("AI out-of-credit alert", () => {
  beforeEach(() => {
    vi.resetModules();
    sendEmail.mockClear();
    process.env.AI_ALERT_EMAIL = "owner@example.com";
  });
  afterEach(() => {
    delete process.env.AI_ALERT_EMAIL;
  });

  it("recognises only out-of-credit errors", async () => {
    const { isOutOfCredit } = await import("@/lib/ai/credit-alert");
    const { AiProviderError } = await import("@/lib/ai/types");
    expect(isOutOfCredit(new AiProviderError("no money", "out_of_credit"))).toBe(true);
    expect(isOutOfCredit(new AiProviderError("busy"))).toBe(false);
    expect(isOutOfCredit(new Error("x"))).toBe(false);
  });

  it("emails the owner once an hour, not on every failed request", async () => {
    const { alertOutOfCredit } = await import("@/lib/ai/credit-alert");
    const { AiProviderError } = await import("@/lib/ai/types");
    const e = new AiProviderError("Gemini's prepaid credits are used up.", "out_of_credit");
    await alertOutOfCredit(e, "asking a question about a lesson page");
    await alertOutOfCredit(e, "asking a question about a lesson page");
    expect(sendEmail).toHaveBeenCalledTimes(1);
    const sent = sendEmail.mock.calls[0][0];
    expect(sent.to).toBe("owner@example.com");
    expect(sent.subject).toContain("out of credit");
    expect(sent.text).toContain("Gemini's prepaid credits are used up.");
  });
});
