import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { Readiness } from "@/lib/ready/load";
import { bandFor, BAND_LABEL } from "@/lib/ready/score";
import { ScoreRing } from "./ReadyBits";

/** Practise: board-ready score and the next exam. The plan page has the steps, so Home's Continue
 *  stays the one next step. */
export function ReadyCard({ ready }: { ready: Readiness }) {
  const band = bandFor(ready.overall, ready.subjects.some((s) => s.band !== "not_started"));
  const next = ready.plan.exams.find((e) => e.daysLeft >= 0);
  return (
    <section
      aria-labelledby="ready-title"
      className="flex flex-wrap items-center gap-4 rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-sky-50 p-4 sm:p-5"
    >
      <ScoreRing score={ready.overall} band={band} size={84} label="Board-ready score" />
      <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-1">
        <h2 id="ready-title" className="text-lg font-bold text-slate-900">
          Board-ready score <span className="font-medium text-emerald-800">· {BAND_LABEL[band]}</span>
        </h2>
        {next && (
          <p className="text-sm text-slate-700">
            {next.subject} exam {next.daysLeft === 0 ? "today" : next.daysLeft === 1 ? "tomorrow" : `in ${next.daysLeft} days`}
          </p>
        )}
      </div>
      <Link
        href="/ready"
        className="flex min-h-11 items-center gap-1 rounded-xl bg-white px-4 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-50"
      >
        See your plan <Icon name="arrowRight" className="h-4 w-4" />
      </Link>
    </section>
  );
}
