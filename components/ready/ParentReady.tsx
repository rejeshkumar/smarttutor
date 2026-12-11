import Link from "next/link";
import type { Readiness } from "@/lib/ready/load";
import { dateLabel } from "@/lib/ready/plan";
import { bandFor, BAND_LABEL, stepText } from "@/lib/ready/score";
import { BandChip, ScoreRing } from "./ReadyBits";

/** Parent view: the child's board-ready score, exams, weakest chapters and this week's plan. */
export function ParentReady({ ready, childId, name }: { ready: Readiness; childId: string; name: string }) {
  const band = bandFor(ready.overall, ready.subjects.some((s) => s.band !== "not_started"));
  const chapters = ready.subjects.flatMap((s) => s.chapters);
  const readyCount = chapters.filter((c) => c.band === "ready").length;
  // Weakest chapters they have started first; untouched ones are in the plan anyway.
  const weakest = chapters
    .filter((c) => c.band !== "ready" && c.band !== "not_started")
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);
  const week = ready.plan.days.slice(0, 7);
  const steps = week.reduce((n, d) => n + d.tasks.length, 0);
  const chaptersThisWeek = [...new Set(week.flatMap((d) => d.tasks.map((t) => `${t.subject} Ch ${t.number}`)))];

  return (
    <section aria-labelledby="board-ready" className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-5">
        <ScoreRing score={ready.overall} band={band} size={96} label={`${name}'s board-ready score`} />
        <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-1">
          <h2 id="board-ready" className="text-lg font-semibold">
            Board-ready score: {BAND_LABEL[band].toLowerCase()}
          </h2>
          <p className="text-sm text-slate-600">
            {readyCount} of {chapters.length} chapters board ready, from chapter tests, quick checks and pages read.
          </p>
        </div>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2">
        {ready.plan.exams.map((e) => {
          const s = ready.subjects.find((x) => x.id === e.subjectId)!;
          return (
            <li key={e.subjectId} className="flex flex-col gap-1 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
              <span className="flex items-center justify-between gap-2">
                <span className="font-semibold">{e.subject}</span>
                <span className="flex items-center gap-2 text-sm">
                  {s.score} <BandChip band={s.band} />
                </span>
              </span>
              <span className="text-sm text-slate-600">
                {e.daysLeft < 0
                  ? "Exam date passed"
                  : `Exam ${dateLabel(e.date)}, ${e.daysLeft === 0 ? "today" : e.daysLeft === 1 ? "tomorrow" : `in ${e.daysLeft} days`}`}
                {e.source === "guess" && " (our guess)"}
              </span>
            </li>
          );
        })}
      </ul>

      {weakest.length > 0 && (
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold text-slate-900">Needs the most work</h3>
          <ul className="flex flex-col gap-1 text-sm">
            {weakest.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-x-3">
                <span>
                  {c.subject} Ch {c.number}. {c.title} <span className="text-slate-500">· {c.score}</span>
                </span>
                <span className="text-slate-600">{stepText(c.steps[0])}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-sm text-slate-700">
        {steps > 0
          ? `This week's plan: ${steps} step${steps === 1 ? "" : "s"}, on ${chaptersThisWeek.slice(0, 4).join(", ")}${chaptersThisWeek.length > 4 ? " and more" : ""}.`
          : "Nothing left on the plan this week."}{" "}
        <Link href={`/ready?child=${childId}`} className="font-semibold text-brand-700 underline">
          See the full plan
        </Link>
      </p>
    </section>
  );
}
