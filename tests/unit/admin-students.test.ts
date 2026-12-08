import { describe, expect, it } from "vitest";
import { cameBackOn, type StudentActivity, studentStatus, suggestedMessage } from "@/lib/admin/students";
import { renderNudgeEmail } from "@/lib/email/nudge";

const NOW = new Date("2026-12-08T09:00:00Z"); // 2:30 PM in India
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString();

function student(over: Partial<StudentActivity> = {}): StudentActivity {
  return {
    student_id: "s1",
    display_name: "Diya Kumar",
    grade_level: "9",
    joined_at: daysAgo(30),
    has_own_login: true,
    consent_status: "granted",
    nudge_email: true,
    first_seen_at: daysAgo(20),
    last_seen_at: daysAgo(1),
    last_completed_at: daysAgo(2),
    week_seconds: 600,
    chapter_number: 5,
    chapter_title: "Is Matter Around Us Pure?",
    last_nudge_at: null,
    ...over,
  };
}

describe("studentStatus", () => {
  it("is on track when active and finishing pages", () => {
    const s = studentStatus(student(), NOW);
    expect(s.need).toBeNull();
    expect(s.note).toBe("On Ch 5");
    expect(s.blocked).toBeNull();
  });

  it("flags 7+ days without learning", () => {
    expect(studentStatus(student({ last_seen_at: daysAgo(9) }), NOW).need).toMatchObject({ kind: "inactive", days: 9, label: "Inactive 9 days" });
    expect(studentStatus(student({ last_seen_at: daysAgo(6) }), NOW).need).toBeNull();
  });

  it("flags a learner who keeps opening pages but hasn't finished one in 7 days", () => {
    const s = studentStatus(student({ last_completed_at: daysAgo(8) }), NOW);
    expect(s.need).toMatchObject({ kind: "stuck", label: "Stuck on Ch 5 for 8 days" });
  });

  it("counts from the first visit when no page was ever finished", () => {
    expect(studentStatus(student({ last_completed_at: null, first_seen_at: daysAgo(10) }), NOW).need?.kind).toBe("stuck");
    expect(studentStatus(student({ last_completed_at: null, first_seen_at: daysAgo(3) }), NOW).need).toBeNull();
  });

  it("flags never started only after 3 days", () => {
    const fresh = student({ last_seen_at: null, first_seen_at: null, last_completed_at: null, joined_at: daysAgo(1) });
    expect(studentStatus(fresh, NOW)).toMatchObject({ need: null, note: "Joined 1 day ago" });
    expect(studentStatus({ ...fresh, joined_at: daysAgo(4) }, NOW).need?.label).toBe("Never started");
  });

  it("blocks a nudge without consent or within 3 days of the last", () => {
    expect(studentStatus(student({ consent_status: "pending" }), NOW).blocked).toBe("No parent consent yet");
    expect(studentStatus(student({ last_nudge_at: daysAgo(2) }), NOW).blocked).toBe("Nudged 2 days ago");
    expect(studentStatus(student({ last_nudge_at: daysAgo(3) }), NOW).blocked).toBeNull();
  });
});

describe("suggestedMessage", () => {
  it("uses the first name and the chapter", () => {
    expect(suggestedMessage("Diya Kumar", student(), "stuck")).toBe(
      "Diya has been working on Chapter 5, Is Matter Around Us Pure? Ten minutes today would get Diya to the next page.",
    );
  });
  it("has a message for learners who never started", () => {
    expect(suggestedMessage("Kabir", student(), "never_started")).toMatch(/^Kabir hasn't opened a lesson/);
  });
});

describe("cameBackOn", () => {
  const nudgeAt = "2026-11-26T05:00:00Z"; // 10:30 AM India, 26 Nov
  it("finds the first learning day after the nudge", () => {
    const days = [
      { day: "2026-11-25", seconds: 300 },
      { day: "2026-11-28", seconds: 120 },
      { day: "2026-11-27", seconds: 0 },
    ];
    expect(cameBackOn(nudgeAt, days, "2026-11-28T10:00:00Z")).toBe("2026-11-28");
  });
  it("counts the same day only when activity came after the nudge", () => {
    const days = [{ day: "2026-11-26", seconds: 300 }];
    expect(cameBackOn(nudgeAt, days, "2026-11-26T08:00:00Z")).toBe("2026-11-26");
    expect(cameBackOn(nudgeAt, days, "2026-11-26T03:00:00Z")).toBeNull();
  });
});

describe("renderNudgeEmail", () => {
  it("escapes the message and includes the stop link", () => {
    const email = renderNudgeEmail({
      parentName: "Rohan",
      childName: "Diya Kumar",
      message: "Keep going <3",
      siteUrl: "https://example.test",
      unsubscribeUrl: "https://example.test/unsubscribe?f=1&t=2&l=nudges",
    });
    expect(email.subject).toBe("A quick note about Diya");
    expect(email.html).toContain("Keep going &lt;3");
    expect(email.html).toContain("Stop these reminders");
    expect(email.text).toContain("https://example.test/unsubscribe?f=1&t=2&l=nudges");
  });
});
