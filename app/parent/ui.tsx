import Link from "next/link";
import { type QuizReport, quizHeadline, triesText } from "@/lib/parent/quiz";
import { type ChildReport, formatDuration, formatLastActive, INDIA_TZ } from "@/lib/parent/report";

/** Progress / Settings switch shown at the top of both Parent pages. */
export function ParentTabs({ current }: { current: "progress" | "settings" }) {
  const tab = (key: typeof current, href: string, label: string) => (
    <Link
      href={href}
      aria-current={current === key ? "page" : undefined}
      className={`rounded-full px-4 py-2 text-sm font-medium ${
        current === key ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Parent pages" className="flex gap-1">
      {tab("progress", "/parent", "Progress")}
      {tab("settings", "/parent/settings", "Settings")}
    </nav>
  );
}

export function ConsentBanner({ again }: { again: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4">
      <p className="text-amber-900">
        {again
          ? "We've updated how we use children's data. Please review and give consent again."
          : "Please give parent consent. It's needed for your children's own logins and the weekly email."}
      </p>
      <Link href="/parent/consent" className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
        Review and give consent
      </Link>
    </div>
  );
}

export function ProgressBar({ done, total, label }: { done: number; total: number; label?: string }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className="block h-2 w-full overflow-hidden rounded-full bg-slate-200"
    >
      <span className="block h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
    </span>
  );
}

const dayLetter = new Intl.DateTimeFormat("en-IN", { timeZone: INDIA_TZ, weekday: "narrow" });
const dayLong = new Intl.DateTimeFormat("en-IN", { timeZone: INDIA_TZ, weekday: "long", day: "numeric", month: "short" });
// Noon India time on a YYYY-MM-DD day, so labels never slip a day.
const dayDate = (day: string) => new Date(`${day}T06:30:00Z`);

export function WeekStrip({ days }: { days: ChildReport["week"]["days"] }) {
  const max = Math.max(...days.map((d) => d.seconds), 60);
  return (
    <ol className="flex items-end gap-2" aria-label="Learning time on each of the last 7 days">
      {days.map((d) => {
        const label = `${dayLong.format(dayDate(d.day))}: ${d.seconds > 0 ? formatDuration(d.seconds) : "no learning"}`;
        return (
          <li key={d.day} className="flex w-6 flex-col items-center gap-1" title={label}>
            <span className="sr-only">{label}</span>
            <span className="flex h-14 w-full items-end" aria-hidden>
              <span
                className={`block w-full rounded-t ${d.seconds > 0 ? "bg-brand-600" : "rounded-b bg-slate-200"}`}
                style={{ height: d.seconds > 0 ? `${Math.max(6, (d.seconds / max) * 56)}px` : "4px" }}
              />
            </span>
            <span aria-hidden className="text-xs text-slate-500">
              {dayLetter.format(dayDate(d.day))}
            </span>
          </li>
        );
      })}
    </ol>
  );
}


/** Section quick checks: one summary line and the most recent sections tried. */
export function QuickChecks({ quiz, now, limit = 4 }: { quiz: QuizReport; now: Date; limit?: number }) {
  const headline = quizHeadline(quiz);
  if (!headline) return null;
  const shown = quiz.sections.slice(0, limit);
  return (
    <section aria-labelledby="quick-checks" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="quick-checks" className="text-lg font-semibold">
          Quick checks
        </h2>
        <p className="text-slate-600">{headline}</p>
      </div>
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {shown.map((s) => (
          <li key={s.sectionId} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3.5">
            <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-0.5">
              <span className="font-semibold">
                {s.chapterNumber != null && <span className="text-slate-500">Ch {s.chapterNumber} · </span>}
                {s.sectionCode && `${s.sectionCode} `}
                {s.sectionTitle ?? "A section"}
              </span>
              <span className="text-sm text-slate-500">
                {triesText(s)} · {formatLastActive(s.lastAt, now)}
              </span>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                s.passed ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"
              }`}
            >
              {s.bestScore} of {s.total} right
            </span>
          </li>
        ))}
      </ul>
      {quiz.sections.length > shown.length && (
        <p className="text-sm text-slate-500">
          Showing the latest {shown.length} of {quiz.sections.length} sections tried.
        </p>
      )}
    </section>
  );
}
