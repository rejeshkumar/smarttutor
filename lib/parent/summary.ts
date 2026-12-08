import { type ChapterReport, type ChildReport, formatDuration } from "@/lib/parent/report";

export type ChapterInProgress = ChapterReport & { subject: string };

/** Chapters the child has opened, most recently used first. */
export function chaptersInProgress(report: ChildReport): ChapterInProgress[] {
  return report.subjects
    .flatMap((s) => s.chapters.map((c) => ({ ...c, subject: s.label })))
    .filter((c) => c.lastSeenAt || c.pagesDone > 0)
    .sort((a, b) => Date.parse(b.lastSeenAt ?? "1970-01-01") - Date.parse(a.lastSeenAt ?? "1970-01-01"));
}

/** Days in the last seven with any learning time. */
export function activeDays(report: ChildReport): number {
  return report.week.days.filter((d) => d.seconds > 0).length;
}

/** One plain sentence a parent can read at a glance, e.g. "Ayush learned for 14 min this week, on 2 days." */
export function weekHeadline(name: string, report: ChildReport): string {
  const days = activeDays(report);
  if (report.week.seconds <= 0) {
    return report.lastActiveAt ? `${name} hasn't learned this week yet.` : `${name} hasn't started learning yet.`;
  }
  const dayText = days === 1 ? "on 1 day" : `on ${days} days`;
  return `${name} learned for ${formatDuration(report.week.seconds)} this week, ${dayText}.`;
}

/** The line under the headline: pages finished and where the child last worked. */
export function weekDetail(report: ChildReport): string | null {
  const latest = chaptersInProgress(report)[0];
  const parts: string[] = [];
  const pages = report.week.pagesCompleted;
  if (pages > 0) parts.push(`Finished ${pages} ${pages === 1 ? "page" : "pages"}`);
  if (latest) parts.push(`${parts.length ? "last" : "Last"} worked on Ch ${latest.chapterNumber}, ${latest.title}`);
  return parts.length ? `${parts.join(", ")}.` : null;
}
