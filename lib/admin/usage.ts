/** What admin_usage() returns: totals plus one row per day (India time). */
export type UsageDay = {
  day: string;
  signups: number;
  child_logins: number;
  learners_added: number;
  logins: number;
  login_users: number;
  active_learners: number;
  learning_seconds: number;
  pages_finished: number;
  quiz_taken: number;
  quiz_passed: number;
  consents: number;
};

export type UsageTotals = {
  parent_accounts: number;
  child_logins: number;
  learners: number;
  families_with_learners: number;
  consent_granted: number;
  consent_pending: number;
  consent_withdrawn: number;
  signed_in_7d: number;
  signed_in_30d: number;
  never_signed_in: number;
  learners_started: number;
  active_today: number;
  active_7d: number;
  active_30d: number;
  pages_finished: number;
  learning_seconds: number;
  quiz_attempts: number;
  quiz_passed: number;
  nudges_sent: number;
};

export type Usage = {
  days: number;
  today: string;
  /** First day sign-ins were counted (India time), or null before anyone signed in. */
  logins_since: string | null;
  totals: UsageTotals;
  daily: UsageDay[];
};

export const USAGE_RANGES = [7, 30, 90] as const;
export type UsageRange = (typeof USAGE_RANGES)[number];

export function parseRange(value: unknown): UsageRange {
  const n = Number(value);
  return (USAGE_RANGES as readonly number[]).includes(n) ? (n as UsageRange) : 30;
}

export function sumOf(days: UsageDay[], key: keyof Omit<UsageDay, "day">): number {
  return days.reduce((t, d) => t + d[key], 0);
}

/** Splits the range into the period shown and the same-length period before it, for a change label. */
export function periodChange(current: number, previous: number): string | null {
  if (previous === 0) return current === 0 ? null : "new";
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) return "same as before";
  return `${pct > 0 ? "+" : ""}${pct}% vs previous`;
}

/** "40%" or "—" when nothing was tried. */
export function rate(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—";
}

/** Whole minutes or hours for a total of seconds: "0 min", "45 min", "3 h 20 min". */
export function formatMinutes(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** "9 Dec" for an ISO day, shown in India time. */
export function shortDay(day: string): string {
  return new Date(`${day}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  });
}

/** What admin_usage_places() returns: counts by the city families gave, by school, and by sign-in place. */
export type PlaceCity = { city: string | null; families: number; learners: number; active: number };
export type PlaceSchool = { school: string | null; city: string | null; learners: number; active: number };
export type SignInPlace = { city: string | null; region: string | null; country: string | null; logins: number; people: number };
export type UsagePlaces = {
  days: number;
  cities: PlaceCity[];
  schools: PlaceSchool[];
  sign_in_places: SignInPlace[];
  /** First day a sign-in place was noted (India time), or null before any. */
  places_since: string | null;
};

/** "Kochi, KL" for a sign-in place; the country only when it isn't India. */
export function signInPlaceLabel(p: Pick<SignInPlace, "city" | "region" | "country">): string {
  if (!p.city) return "Not known";
  const parts = [p.city];
  if (p.region && p.region.toUpperCase() !== p.city.toUpperCase()) parts.push(p.region);
  if (p.country && p.country !== "IN") parts.push(p.country);
  return parts.join(", ");
}
