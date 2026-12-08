import { indiaDay } from "@/lib/parent/report";

/** One row of admin_student_activity(). */
export type StudentActivity = {
  student_id: string;
  display_name: string;
  grade_level: string;
  joined_at: string;
  has_own_login: boolean;
  consent_status: string;
  nudge_email: boolean;
  first_seen_at: string | null;
  last_seen_at: string | null;
  last_completed_at: string | null;
  week_seconds: number;
  chapter_number: number | null;
  chapter_title: string | null;
  last_nudge_at: string | null;
};

/** Days without learning, or without finishing a page, before a learner needs a nudge. */
export const NUDGE_AFTER_DAYS = 7;
/** A learner who joined this many days ago and never opened a lesson needs a nudge. */
export const NEVER_STARTED_AFTER_DAYS = 3;
/** At most one nudge per learner in this many days (the database enforces it too). */
export const NUDGE_GAP_DAYS = 3;

export type NudgeKind = "inactive" | "stuck" | "never_started";

export type StudentStatus = {
  /** Why this learner needs a nudge, or null when they are on track. */
  need: { kind: NudgeKind; days: number; label: string } | null;
  /** Short line for on-track learners, e.g. "Ch 7" or "Joined 2 days ago". */
  note: string;
  /** Null when a nudge can be sent now, otherwise why not. */
  blocked: string | null;
};

/** Whole India-time days between two instants. */
export function daysBetween(fromIso: string, now: Date): number {
  return Math.max(0, Math.round((Date.parse(indiaDay(now)) - Date.parse(indiaDay(new Date(fromIso)))) / 86_400_000));
}

function chapterName(a: StudentActivity) {
  return a.chapter_number != null ? `Ch ${a.chapter_number}` : "a chapter";
}

/** Decides whether a learner needs a nudge, and whether one may be sent. Pure, so it is unit-tested. */
export function studentStatus(a: StudentActivity, now: Date): StudentStatus {
  let need: StudentStatus["need"] = null;
  let note = "On track";

  if (!a.last_seen_at) {
    const days = daysBetween(a.joined_at, now);
    if (days >= NEVER_STARTED_AFTER_DAYS) need = { kind: "never_started", days, label: "Never started" };
    else note = days === 0 ? "Joined today" : `Joined ${days} ${days === 1 ? "day" : "days"} ago`;
  } else {
    const idle = daysBetween(a.last_seen_at, now);
    // Last time the learner moved forward: their last finished page, or when they started.
    const moved = a.last_completed_at ?? a.first_seen_at ?? a.last_seen_at;
    const stalled = daysBetween(moved, now);
    if (idle >= NUDGE_AFTER_DAYS) need = { kind: "inactive", days: idle, label: `Inactive ${idle} days` };
    else if (stalled >= NUDGE_AFTER_DAYS)
      need = { kind: "stuck", days: stalled, label: `Stuck on ${chapterName(a)} for ${stalled} days` };
    else if (a.chapter_number != null) note = `On Ch ${a.chapter_number}`;
  }

  let blocked: string | null = null;
  if (a.consent_status !== "granted") blocked = "No parent consent yet";
  else if (a.last_nudge_at && daysBetween(a.last_nudge_at, now) < NUDGE_GAP_DAYS) blocked = `Nudged ${nudgedAgo(a.last_nudge_at, now)}`;

  return { need, note, blocked };
}

function nudgedAgo(iso: string, now: Date) {
  const d = daysBetween(iso, now);
  return d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
}

/** The note under the reason: when they were last nudged, if ever. */
export function lastNudgeText(a: StudentActivity, now: Date): string {
  return a.last_nudge_at ? `Nudged ${nudgedAgo(a.last_nudge_at, now)}` : "Not nudged yet";
}

/** Adds a full stop unless the text already ends a sentence (chapter titles can end in "?"). */
const sentence = (text: string) => (/[.?!]$/.test(text) ? text : `${text}.`);

/** The message the admin starts from, written from the reason. Uses the first name only. */
export function suggestedMessage(name: string, a: StudentActivity, kind: NudgeKind | null): string {
  const first = name.trim().split(/\s+/)[0] || name;
  const chapter = a.chapter_number != null && a.chapter_title ? `Chapter ${a.chapter_number}, ${a.chapter_title}` : null;
  switch (kind) {
    case "never_started":
      return `${first} hasn't opened a lesson on SmartTutor yet. Ten minutes today is a good way to start.`;
    case "stuck":
      return chapter
        ? `${sentence(`${first} has been working on ${chapter}`)} Ten minutes today would get ${first} to the next page.`
        : `${first} is partway through a chapter. Ten minutes today would get ${first} to the next page.`;
    case "inactive":
      return chapter
        ? `We miss ${first} on SmartTutor! ${sentence(`${first} was last on ${chapter}`)} Ten minutes today picks it up again.`
        : `We miss ${first} on SmartTutor! Ten minutes today picks it up again.`;
    default:
      return chapter
        ? `${sentence(`${first} is doing well on ${chapter}`)} Keep it up with ten minutes today!`
        : `Keep it up, ${first}! Ten minutes today keeps the streak going.`;
  }
}

/**
 * The first India-time day the learner studied after a nudge, or null if they haven't yet.
 * Same-day learning counts only when their last activity came after the nudge. Pure, so it is unit-tested.
 */
export function cameBackOn(
  nudgeAt: string,
  learningDays: Array<{ day: string; seconds: number }>,
  lastSeenAt: string | null,
): string | null {
  const nudgeDay = indiaDay(new Date(nudgeAt));
  const later = learningDays
    .filter((d) => d.seconds > 0 && d.day > nudgeDay)
    .map((d) => d.day)
    .sort()[0];
  if (lastSeenAt && Date.parse(lastSeenAt) > Date.parse(nudgeAt) && indiaDay(new Date(lastSeenAt)) === nudgeDay) {
    return nudgeDay;
  }
  return later ?? null;
}
