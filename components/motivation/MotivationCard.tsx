import Link from "next/link";
import { levelProgress } from "@/lib/motivation/levels";
import { lockedBadges, streakLine, type Motivation } from "@/lib/motivation/summary";
import { Icon } from "@/components/ui/Icon";
import { Medal } from "./Medal";

/** Home: streak flame, level and XP bar, and the latest badges, in one playful card. */
export function MotivationCard({ m }: { m: Motivation }) {
  const lvl = levelProgress(m.xp);
  const recent = [...m.badges].reverse().slice(0, 4);
  const next = lockedBadges(m).slice(0, Math.max(0, 4 - recent.length));
  const lit = m.streak > 0 && m.todayActive;
  return (
    <section aria-labelledby="streak-title" className="grid gap-3 sm:grid-cols-2">
      <div className="flex items-center gap-4 rounded-3xl border border-orange-200 bg-orange-50 p-4 sm:p-5">
        <span
          aria-hidden
          className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${
            lit ? "st-flame bg-gradient-to-b from-amber-400 to-orange-600 text-white" : "bg-orange-100 text-orange-400"
          }`}
        >
          <Icon name="flame" className="h-8 w-8" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="streak-title" className="text-lg font-bold text-orange-900">
            {m.streak}-day streak
          </h2>
          <p className="text-sm text-orange-800">{streakLine(m)}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-orange-700" title="One missed day a week won't break your streak.">
            <Icon name="shield" className="h-3.5 w-3.5" />
            {m.freezeReady ? "Streak freeze ready" : "Streak freeze used this week"}
          </p>
        </div>
      </div>

      <Link
        href="/badges"
        className="group flex flex-col gap-2 rounded-3xl border border-violet-200 bg-violet-50 p-4 hover:border-violet-300 sm:p-5"
      >
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-lg font-bold text-violet-900">
            Level {lvl.level} <span className="font-medium text-violet-700">· {lvl.title}</span>
          </p>
          <p className="text-sm font-semibold text-violet-700">{m.xp} XP</p>
        </div>
        <div
          className="h-2.5 overflow-hidden rounded-full bg-violet-200"
          role="progressbar"
          aria-label={`Level ${lvl.level} progress`}
          aria-valuenow={lvl.pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${Math.max(lvl.pct, 3)}%` }} />
        </div>
        <p className="text-xs text-violet-700">{lvl.toNext} XP to level {lvl.level + 1}</p>
        <div className="mt-1 flex items-center gap-2">
          {recent.map((b) => (
            <Medal key={b.badge.key} badge={b.badge} size="sm" />
          ))}
          {next.map((b) => (
            <Medal key={b.key} badge={b} size="sm" locked />
          ))}
          <span className="ml-auto flex items-center gap-0.5 text-sm font-semibold text-violet-700 group-hover:underline">
            {m.badges.length} badge{m.badges.length === 1 ? "" : "s"}
            <Icon name="chevronRight" className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </section>
  );
}
