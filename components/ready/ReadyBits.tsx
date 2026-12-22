import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { BAND_LABEL, stepHref, stepText, type Band, type ChapterReady } from "@/lib/ready/score";
import type { PlanTask } from "@/lib/ready/plan";

export const BAND_STYLE: Record<Band, { ring: string; chip: string; bar: string }> = {
  ready: { ring: "#059669", chip: "bg-emerald-100 text-emerald-800", bar: "bg-emerald-500" },
  nearly: { ring: "#0d9488", chip: "bg-teal-100 text-teal-800", bar: "bg-teal-500" },
  building: { ring: "#d97706", chip: "bg-amber-100 text-amber-900", bar: "bg-amber-500" },
  started: { ring: "#ea580c", chip: "bg-orange-100 text-orange-900", bar: "bg-orange-500" },
  not_started: { ring: "#94a3b8", chip: "bg-slate-100 text-slate-700", bar: "bg-slate-300" },
};

/** A round gauge with the score in the middle. */
export function ScoreRing({ score, band, size = 112, label }: { score: number; band: Band; size?: number; label: string }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${score} out of 100, ${BAND_LABEL[band]}`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" className="stroke-slate-200" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          stroke={BAND_STYLE[band].ring}
          strokeDasharray={`${(c * Math.max(score, 1)) / 100} ${c}`}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center">
        <span className="flex flex-col items-center leading-none">
          <span className="font-bold text-slate-900" style={{ fontSize: size * 0.3 }}>
            {score}
          </span>
          <span className="text-slate-500" style={{ fontSize: Math.max(10, size * 0.1) }}>
            of 100
          </span>
        </span>
      </span>
    </div>
  );
}

export function BandChip({ band }: { band: Band }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${BAND_STYLE[band].chip}`}>{BAND_LABEL[band]}</span>;
}

export function ScoreBar({ score, band, label }: { score: number; band: Band; label: string }) {
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-slate-200"
      role="progressbar"
      aria-label={label}
      aria-valuenow={score}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={`h-full rounded-full ${BAND_STYLE[band].bar}`} style={{ width: `${Math.max(score, 2)}%` }} />
    </div>
  );
}

const STEP_ICON: Record<PlanTask["step"]["kind"], Parameters<typeof Icon>[0]["name"]> = {
  read: "file",
  quick_checks: "check",
  test: "pencil",
  retake: "repeat",
  refresh: "bolt",
  keep: "star",
};

/** One thing to do, linking straight to where it happens. */
export function TaskRow({ task, linked = true }: { task: PlanTask; linked?: boolean }) {
  const body = (
    <>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
        <Icon name={STEP_ICON[task.step.kind]} className="h-5 w-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold text-slate-900">{stepText(task.step)}</span>
        <span className="truncate text-sm text-slate-600">
          {task.subject} · Ch {task.number}. {task.chapter}
        </span>
      </span>
      {linked && <Icon name="chevronRight" className="h-5 w-5 shrink-0 text-slate-400" />}
    </>
  );
  return linked ? (
    <Link href={stepHref(task.step, task.slug)} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-slate-50">
      {body}
    </Link>
  ) : (
    <div className="flex items-center gap-3 px-3 py-2.5">{body}</div>
  );
}

/** A chapter's score with what to do next. */
export function ChapterRow({ c, linked = true }: { c: ChapterReady; linked?: boolean }) {
  const step = c.steps[0];
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
      <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-1">
        <span className="font-semibold text-slate-900">
          <span className="text-slate-500">Ch {c.number}.</span> {c.title}
        </span>
        {linked && step.kind !== "keep" ? (
          <Link href={stepHref(step, c.slug)} className="flex min-h-11 items-center self-start text-sm font-medium text-brand-700 hover:underline">
            {stepText(step)}
          </Link>
        ) : (
          <span className="text-sm text-slate-600">{stepText(step)}</span>
        )}
      </div>
      <div className="flex w-full items-center gap-3 sm:w-56">
        <div className="flex-1">
          <ScoreBar score={c.score} band={c.band} label={`Chapter ${c.number} board-ready score`} />
        </div>
        <span className="w-8 text-right font-semibold text-slate-900 tabular-nums">{c.score}</span>
        <BandChip band={c.band} />
      </div>
    </li>
  );
}
