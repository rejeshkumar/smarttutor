import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { RevisionToday } from "@/lib/revision/cards";

/** Home: the 5-minute swipe revision, and how much of it was done today. */
export function RevisionCard({ today }: { today: RevisionToday | null }) {
  const done = today?.cards ?? 0;
  return (
    <Link
      href="/revise"
      className="relative flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 p-4 text-white shadow-lg shadow-orange-200/60 hover:brightness-105 dark:shadow-none sm:p-5"
    >
      <span aria-hidden className="relative grid h-12 w-12 shrink-0 place-items-center">
        {/* a little stack of cards */}
        <span className="absolute h-10 w-8 rotate-[-10deg] rounded-lg bg-white/35" />
        <span className="absolute h-10 w-8 rotate-[8deg] rounded-lg bg-white/55" />
        <span className="absolute grid h-10 w-8 place-items-center rounded-lg bg-white text-orange-600">
          <Icon name="bolt" className="h-5 w-5" />
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold">Quick revision</span>
        <span className="block text-sm text-white/90">
          {done > 0
            ? `${done} card${done === 1 ? "" : "s"} today · +${today?.xp ?? 0} XP. Swipe a few more?`
            : "5 minutes of swipe cards: key words and one-tap questions. Up to 50 XP a day."}
        </span>
      </span>
      <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-orange-600">{done > 0 ? "More" : "Start"}</span>
    </Link>
  );
}
