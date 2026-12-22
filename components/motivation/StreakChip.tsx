import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { Motivation } from "@/lib/motivation/summary";

/** Streak and level in one small chip; the details are on the Me tab. */
export function StreakChip({ m }: { m: Motivation }) {
  return (
    <Link
      href="/me"
      aria-label={`${m.streak}-day streak, level ${m.level}. See your progress`}
      className="flex min-h-11 items-center gap-1.5 rounded-full bg-amber-100 px-3 text-sm font-semibold text-amber-900"
    >
      <Icon name="flame" className={`h-4 w-4 ${m.todayActive ? "text-orange-600" : "text-amber-700"}`} />
      <span aria-hidden>
        {m.streak} {m.streak === 1 ? "day" : "days"} · Level {m.level}
      </span>
    </Link>
  );
}
