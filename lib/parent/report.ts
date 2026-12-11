import type { ChapterWithLessons } from "@/lib/curriculum/repository";

export const INDIA_TZ = "Asia/Kolkata";

export type ProgressRow = {
  lessonPageId: string;
  completionStatus: "in_progress" | "completed";
  lastSeenAt: string;
  completedAt: string | null;
  activeSeconds: number;
};

export type DailyTime = { day: string; seconds: number };

export type SubjectChapters = { label: string; chapters: ChapterWithLessons[]; id?: string; name?: string };

export type SectionReport = { id: string; code: string; title: string; pagesDone: number; pagesTotal: number; seconds: number };

export type ChapterReport = {
  id: string;
  slug: string;
  chapterNumber: number;
  title: string;
  pagesDone: number;
  pagesTotal: number;
  seconds: number;
  lastSeenAt: string | null;
  sections: SectionReport[];
};

export type RecentItem = { pageTitle: string; chapterTitle: string; lastSeenAt: string; completed: boolean };

export type ChildReport = {
  lastActiveAt: string | null;
  totalSeconds: number;
  pagesDone: number;
  pagesTotal: number;
  week: { seconds: number; pagesCompleted: number; days: DailyTime[]; previousSeconds?: number };
  subjects: Array<{ label: string; chapters: ChapterReport[]; id?: string; name?: string }>;
  recent: RecentItem[];
};

/** Calendar day (YYYY-MM-DD) in India time. */
export function indiaDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: INDIA_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** The last seven India-time days, oldest first, ending today. */
export function lastSevenDays(now: Date): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) days.push(indiaDay(new Date(now.getTime() - i * 86_400_000)));
  return days;
}

/** First India-time day of the 7 days before {@link lastSevenDays}. */
export function previousWeekStart(now: Date): string {
  return indiaDay(new Date(now.getTime() - 13 * 86_400_000));
}

function latest(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(b) > Date.parse(a) ? b : a;
}

/** Everything the parent progress view shows for one child. Pure, so it is unit-tested. */
export function buildChildReport(
  subjects: SubjectChapters[],
  progress: ProgressRow[],
  daily: DailyTime[],
  now: Date,
): ChildReport {
  const byPage = new Map(progress.map((p) => [p.lessonPageId, p]));
  const pageInfo = new Map<string, { pageTitle: string; chapterTitle: string }>();

  let pagesDone = 0;
  let pagesTotal = 0;
  const subjectReports = subjects.map((subject) => ({
    label: subject.label,
    ...(subject.id ? { id: subject.id, name: subject.name } : {}),
    chapters: subject.chapters.map((ch): ChapterReport => {
      let chapterLastSeen: string | null = null;
      const sections = ch.sections.map((s): SectionReport => {
        let done = 0;
        let seconds = 0;
        for (const page of s.pages) {
          pageInfo.set(page.id, { pageTitle: page.title, chapterTitle: ch.title });
          const p = byPage.get(page.id);
          if (!p) continue;
          if (p.completionStatus === "completed") done++;
          seconds += p.activeSeconds;
          chapterLastSeen = latest(chapterLastSeen, p.lastSeenAt);
        }
        return { id: s.id, code: s.code, title: s.title, pagesDone: done, pagesTotal: s.pages.length, seconds };
      });
      const report: ChapterReport = {
        id: ch.id,
        slug: ch.slug,
        chapterNumber: ch.chapterNumber,
        title: ch.title,
        pagesDone: sections.reduce((n, s) => n + s.pagesDone, 0),
        pagesTotal: sections.reduce((n, s) => n + s.pagesTotal, 0),
        seconds: sections.reduce((n, s) => n + s.seconds, 0),
        lastSeenAt: chapterLastSeen,
        sections,
      };
      pagesDone += report.pagesDone;
      pagesTotal += report.pagesTotal;
      return report;
    }),
  }));

  const days = lastSevenDays(now);
  const dailyMap = new Map(daily.map((d) => [d.day, d.seconds]));
  const weekDays = days.map((day) => ({ day, seconds: dailyMap.get(day) ?? 0 }));
  const weekStart = days[0];
  const pagesCompletedThisWeek = progress.filter(
    (p) => p.completedAt && indiaDay(new Date(p.completedAt)) >= weekStart,
  ).length;

  const recent = [...progress]
    .filter((p) => pageInfo.has(p.lessonPageId))
    .sort((a, b) => Date.parse(b.lastSeenAt) - Date.parse(a.lastSeenAt))
    .slice(0, 8)
    .map((p) => ({ ...pageInfo.get(p.lessonPageId)!, lastSeenAt: p.lastSeenAt, completed: p.completionStatus === "completed" }));

  return {
    lastActiveAt: progress.reduce<string | null>((acc, p) => latest(acc, p.lastSeenAt), null),
    totalSeconds: progress.reduce((n, p) => n + p.activeSeconds, 0),
    pagesDone,
    pagesTotal,
    week: {
      seconds: weekDays.reduce((n, d) => n + d.seconds, 0),
      pagesCompleted: pagesCompletedThisWeek,
      days: weekDays,
      // The 7 days before this week (the loader fetches 14 days).
      previousSeconds: daily.filter((d) => d.day < weekStart && d.day >= previousWeekStart(now)).reduce((n, d) => n + d.seconds, 0),
    },
    subjects: subjectReports,
    recent,
  };
}

/** "1 h 5 min", "12 min", "under a minute", "none". */
export function formatDuration(seconds: number): string {
  if (seconds <= 0) return "none";
  if (seconds < 60) return "under a minute";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** "just now", "25 min ago", "3 h ago", "yesterday", "4 days ago", or a date for older activity. */
export function formatLastActive(iso: string | null, now: Date): string {
  if (!iso) return "Not started yet";
  const then = new Date(iso);
  const mins = Math.floor((now.getTime() - then.getTime()) / 60_000);
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 24 * 60 && indiaDay(then) === indiaDay(now)) return `${Math.floor(mins / 60)} h ago`;
  const dayDiff = Math.round((Date.parse(indiaDay(now)) - Date.parse(indiaDay(then))) / 86_400_000);
  if (dayDiff === 1) return "yesterday";
  if (dayDiff < 7) return `${dayDiff} days ago`;
  return new Intl.DateTimeFormat("en-IN", { timeZone: INDIA_TZ, day: "numeric", month: "short", year: "numeric" }).format(then);
}
