import Link from "next/link";
import type { ChallengeStatus } from "@/lib/motivation/load";
import { Icon } from "@/components/ui/Icon";

/** Home: today's 60-second challenge, or how it went. */
export function ChallengeCard({ status }: { status: ChallengeStatus }) {
  if (!status.available) return null;
  if (status.answered) {
    return (
      <Link
        href="/challenge"
        className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-4 hover:bg-slate-50 sm:p-5"
      >
        <span
          aria-hidden
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${
            status.correct ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
          }`}
        >
          <Icon name={status.correct ? "check" : "bolt"} className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-slate-900">
            Daily challenge {status.correct ? "done!" : "taken"} · +{status.xp} XP
          </span>
          <span className="block text-sm text-slate-600">A new question unlocks tomorrow. See how your class did.</span>
        </span>
        <Icon name="chevronRight" className="h-5 w-5 text-slate-400" />
      </Link>
    );
  }
  return (
    <Link
      href="/challenge"
      className="st-shine relative flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-fuchsia-600 via-violet-600 to-indigo-600 p-4 text-white shadow-lg shadow-violet-300/50 hover:brightness-110 dark:shadow-none sm:p-5"
    >
      <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/20">
        <Icon name="bolt" className="h-7 w-7" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold">Daily challenge</span>
        <span className="block text-sm text-white/85">
          {status.started ? "Your clock is running. Jump back in!" : "60 seconds, one question, same for your whole class. Up to 30 XP."}
        </span>
      </span>
      <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-violet-700">Play</span>
    </Link>
  );
}
