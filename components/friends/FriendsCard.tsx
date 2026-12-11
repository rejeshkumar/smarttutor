import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { daysLeftInWeek, leagueLine, ordinal, type FriendsHome } from "@/lib/friends/home";
import { Avatar } from "./Avatar";

/** Home: this week's league at a glance, or an invitation to add friends. */
export function FriendsCard({ f }: { f: FriendsHome }) {
  if (!f.on) {
    return (
      <Link
        href="/friends"
        className="flex items-center gap-4 rounded-3xl border border-dashed border-violet-300 bg-white p-4 hover:bg-violet-50 sm:p-5"
      >
        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-violet-100 text-2xl">
          🤝
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-slate-900">New: friends, squads and a weekly league</span>
          <span className="block text-sm text-slate-600">
            {f.isParent ? "Switch it on to learn alongside classmates." : "Ask your parent to switch it on."}
          </span>
        </span>
        <Icon name="chevronRight" className="h-5 w-5 text-slate-400" />
      </Link>
    );
  }
  const me = f.league.find((l) => l.me);
  const top = f.league.slice(0, 3);
  const invites = f.requests.length + f.squads.filter((s) => !s.joined).length;
  if (f.league.length < 2 || !me) {
    return (
      <Link
        href="/friends"
        className="flex items-center gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-4 hover:border-amber-300 sm:p-5"
      >
        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
          <Icon name="trophy" className="h-7 w-7" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-amber-900">Start your weekly league</span>
          <span className="block text-sm text-amber-800">
            {invites > 0
              ? `You have ${invites} invite${invites === 1 ? "" : "s"} waiting!`
              : `Share your code ${f.code} with a classmate to add them.`}
          </span>
        </span>
        <Icon name="chevronRight" className="h-5 w-5 text-amber-500" />
      </Link>
    );
  }
  return (
    <Link
      href="/friends"
      className="group flex flex-col gap-3 rounded-3xl border border-amber-200 bg-amber-50 p-4 hover:border-amber-300 sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
          <Icon name="trophy" className="h-7 w-7" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold text-amber-900">
            You&apos;re {ordinal(me.place)} of {f.league.length} this week
          </span>
          <span className="block text-sm text-amber-800">{leagueLine(f.league, daysLeftInWeek(new Date()))}</span>
        </span>
        {invites > 0 && (
          <span className="rounded-full bg-rose-500 px-2.5 py-1 text-xs font-bold text-white">{invites} new</span>
        )}
      </div>
      <ol className="flex gap-2">
        {top.map((l) => (
          <li
            key={l.studentId}
            className={`flex min-w-0 flex-1 items-center gap-2 rounded-2xl px-2.5 py-2 ${l.me ? "bg-white ring-2 ring-amber-400" : "bg-white/80"}`}
          >
            <Avatar name={l.name} small />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-slate-900">{l.me ? "You" : l.name}</span>
              <span className="block text-xs text-slate-500">{l.points} pts</span>
            </span>
          </li>
        ))}
      </ol>
    </Link>
  );
}
