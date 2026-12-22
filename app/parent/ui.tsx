import Link from "next/link";
import { formatMarks, gradeBand, percent } from "@/lib/exam/paper";
import type { ExamAttemptRow } from "@/lib/parent/load";
import { type QuizReport, quizHeadline, triesText } from "@/lib/parent/quiz";
import { type ChildReport, formatDuration, formatLastActive, INDIA_TZ } from "@/lib/parent/report";
import type { TalkPoint } from "@/lib/parent/talk";
import { RecheckLock } from "./RecheckLock";
import { lockParent } from "./unlock/actions";
import { Icon } from "@/components/ui/Icon";

/** Progress / Settings switch shown at the top of both Parent pages. */
export function ParentTabs({ current, locks }: { current: "progress" | "settings"; locks: boolean }) {
  const tab = (key: typeof current, href: string, label: string) => (
    <Link
      href={href}
      aria-current={current === key ? "page" : undefined}
      className={`flex min-h-11 items-center rounded-full px-4 text-sm font-medium ${
        current === key ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Parent pages" className="flex items-center gap-1">
      {tab("progress", "/parent", "Progress")}
      {tab("settings", "/parent/settings", "Settings")}
      {locks && (
        <form action={lockParent} className="ml-auto">
          <RecheckLock />
          <button className="min-h-11 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700">Lock</button>
        </form>
      )}
    </nav>
  );
}

/** Consent shown as the last step of setting up, not as a warning. */
export function SetupCard({ again, hasChild }: { again: boolean; hasChild: boolean }) {
  if (again) {
    return (
      <section aria-label="Consent update" className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-5">
        <h2 className="font-semibold text-slate-900">We&apos;ve updated how we use children&apos;s data</h2>
        <p className="text-slate-700">Please read the change and give consent again. Child logins and the weekly email wait until you do.</p>
        <Link href="/parent/consent" className="self-start rounded-xl bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700">
          Review the change
        </Link>
      </section>
    );
  }
  const steps = [
    { label: "Create your parent account", done: true },
    { label: "Add your child", done: hasChild },
    { label: "Give parent consent", done: false, note: "Needed for your child's own login and the weekly email." },
  ];
  const left = steps.filter((s) => !s.done).length;
  return (
    <section aria-labelledby="setup" className="flex flex-col gap-4 rounded-2xl border border-brand-100 bg-brand-50 p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="setup" className="font-semibold text-slate-900">
          Finish setup
        </h2>
        <span className="text-sm font-medium text-brand-700">
          {left} {left === 1 ? "step" : "steps"} left
        </span>
      </div>
      <ol className="flex flex-col gap-3">
        {steps.map((s) => (
          <li key={s.label} className="flex items-start gap-3">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                s.done ? "bg-brand-600 text-white" : "border-2 border-brand-600 bg-white"
              }`}
            >
              {s.done && <Icon name="check" className="h-4 w-4" />}
            </span>
            <span className="flex flex-col">
              <span className={s.done ? "text-slate-500 line-through decoration-slate-300" : "font-medium text-slate-900"}>{s.label}</span>
              {!s.done && s.note && <span className="text-sm text-slate-600">{s.note}</span>}
            </span>
          </li>
        ))}
      </ol>
      <Link
        href={hasChild ? "/parent/consent" : "/dashboard"}
        className="flex h-12 items-center justify-center rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 sm:self-start"
      >
        {hasChild ? "Give consent" : "Add your child"}
      </Link>
    </section>
  );
}

/** "Praise" and "Ask about": what to say to the child tonight. */
export function TalkPoints({ name, points }: { name: string; points: TalkPoint[] }) {
  if (points.length === 0) return null;
  return (
    <section aria-labelledby="talk" className="flex flex-col gap-3">
      <h2 id="talk" className="text-lg font-semibold">
        Talk with {name} tonight
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {points.map((p) => (
          <li
            key={p.kind}
            className={`flex flex-col gap-2 rounded-2xl border p-5 ${
              p.kind === "praise" ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"
            }`}
          >
            <span
              className={`flex items-center gap-2 text-sm font-semibold uppercase tracking-wide ${
                p.kind === "praise" ? "text-emerald-800" : "text-amber-900"
              }`}
            >
              <Icon name={p.kind === "praise" ? "star" : "chat"} className="h-4 w-4" />
              {p.kind === "praise" ? "Praise" : "Ask about"}
            </span>
            <p className="text-slate-700">{p.what}</p>
            <p className="font-medium text-slate-900">{p.say}</p>
          </li>
        ))}
      </ul>
    </section>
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

/** Chapter tests (exam mode): the latest papers with marks; parents can open each one. */
export function ChapterTests({ tests, now, limit = 4, linkToPaper = true }: { tests: ExamAttemptRow[]; now: Date; limit?: number; linkToPaper?: boolean }) {
  if (tests.length === 0) return null;
  const shown = tests.slice(0, limit);
  return (
    <section aria-labelledby="chapter-tests" className="flex flex-col gap-3">
      <h2 id="chapter-tests" className="text-lg font-semibold">
        Chapter tests
      </h2>
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {shown.map((t) => {
          const pct = t.score === null ? null : percent(t.score, t.total);
          const body = (
            <>
              <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-0.5">
                <span className="font-semibold">
                  {t.chapterNumber != null && <span className="text-slate-500">Ch {t.chapterNumber} · </span>}
                  {t.chapterTitle ?? "A chapter"}
                </span>
                <span className="text-sm text-slate-500">Handed in {formatLastActive(t.submittedAt, now)}</span>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  pct === null ? "bg-slate-100 text-slate-700" : pct >= 60 ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"
                }`}
              >
                {t.score === null || pct === null ? "Being marked" : `${formatMarks(t.score)} / ${t.total} · ${gradeBand(pct)}`}
              </span>
            </>
          );
          return (
            <li key={t.id}>
              {linkToPaper ? (
                <Link href={`/exam/result/${t.id}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3.5 hover:bg-slate-50">
                  {body}
                </Link>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3.5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
