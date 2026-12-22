import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { AddFriendForm, CodeCard, CreateSquadForm, InviteForm } from "@/components/friends/forms";
import { Avatar } from "@/components/friends/Avatar";
import { Icon } from "@/components/ui/Icon";
import { isAdmin } from "@/lib/admin/auth";
import { CHEER_KEYS, CHEERS, daysLeftInWeek, leagueLine, ordinal, type FriendsHome, type LeagueRow, type Squad } from "@/lib/friends/home";
import { loadFriends } from "@/lib/friends/load";
import { squadIcon } from "@/lib/friends/squads";
import { getActiveStudent, isLearnerAccount } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";
import { answerRequest, answerSquadInvite, leaveSquad, removeFriend, renewCode, sendCheer } from "./actions";

export default function FriendsPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading…</p>}>
      <Friends />
    </Suspense>
  );
}

const dayFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

async function Friends() {
  await io(); // the league week and streaks depend on the current time
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const [active, admin, learner] = await Promise.all([getActiveStudent(supabase), isAdmin(supabase), isLearnerAccount(supabase)]);
  if (!active) redirect("/dashboard");
  const f = await loadFriends(supabase, active.id);
  const firstName = active.displayName.trim().split(/\s+/)[0];

  return (
    <>
      <AppHeader studentName={active.displayName} showAdmin={admin} showParent={!learner} />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:py-10">
        <Link href="/dashboard" className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-slate-600 hover:text-slate-900">
          <Icon name="chevronLeft" className="h-4 w-4" /> Home
        </Link>
        {!f ? (
          <p className="text-slate-600">Friends couldn&apos;t load. Try again in a moment.</p>
        ) : !f.on ? (
          <TurnOn consent={f.consent} isParent={f.isParent} />
        ) : (
          <FriendsOn f={f} name={firstName} />
        )}
      </main>
    </>
  );
}

function TurnOn({ consent, isParent }: { consent: boolean; isParent: boolean }) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-3xl border border-violet-200 bg-violet-50 p-6 text-center sm:p-10">
      <span aria-hidden className="text-5xl">
        🤝
      </span>
      <h1 className="text-2xl font-extrabold text-violet-900">Learn with your friends</h1>
      <ul className="flex max-w-md flex-col gap-1 text-violet-900">
        <li>🏆 A weekly league that rewards effort, not just marks</li>
        <li>🔥 Squads that keep a streak together</li>
        <li>👏 Send cheers to keep each other going</li>
      </ul>
      {isParent ? (
        <>
          <p className="max-w-md text-sm text-violet-800">
            Friends is off until you switch it on. Friends join only with a private code, see just a first name and
            class, and there is no chat.
            {!consent && " You'll need to give parent consent first."}
          </p>
          <Link
            href={consent ? "/parent/settings#friends" : "/parent/consent"}
            className="inline-flex min-h-11 items-center rounded-2xl bg-violet-600 px-5 font-bold text-white hover:bg-violet-700"
          >
            {consent ? "Turn on Friends" : "Give parent consent"}
          </Link>
        </>
      ) : (
        <p className="max-w-md font-semibold text-violet-800">
          Ask your parent to switch on Friends in their Parent settings.
        </p>
      )}
    </section>
  );
}

function FriendsOn({ f, name }: { f: Extract<FriendsHome, { on: true }>; name: string }) {
  const weekEnd = new Date(Date.parse(f.weekStart) + 6 * 86400000);
  const friendsById = new Map(f.friends.map((x) => [x.studentId, x]));
  return (
    <>
      <section aria-labelledby="league-title" className="overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-[#c2410c] via-[#be3a1a] to-[#be123c] p-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 id="league-title" className="flex items-center gap-2 text-2xl font-extrabold">
                <Icon name="trophy" className="h-7 w-7" /> Weekly league
              </h1>
              <p className="text-sm text-white">
                {dayFmt.format(new Date(f.weekStart))} to {dayFmt.format(weekEnd)} · resets every Monday
              </p>
            </div>
          </div>
          <p className="mt-3 text-lg font-bold">{leagueLine(f.league, daysLeftInWeek(new Date()))}</p>
          {f.lastWeek && (
            <p className="text-sm text-white">
              Last week you came {ordinal(f.lastWeek.place)} of {f.lastWeek.of} with {f.lastWeek.points} points.
            </p>
          )}
        </div>
        <ol className="divide-y divide-slate-100">
          {f.league.map((row) => (
            <LeagueItem key={row.studentId} row={row} canCheer={friendsById.has(row.studentId)} />
          ))}
        </ol>
        <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Points = XP you earn this week + 10 for every day you learn. Turning up counts as much as top marks.
        </p>
      </section>

      {f.cheers.length > 0 && (
        <section aria-label="Cheers for you" className="flex flex-wrap gap-2">
          {f.cheers.map((c, i) => (
            <span key={i} className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900">
              {CHEERS[c.cheer].emoji} {c.name}: {CHEERS[c.cheer].label}!
            </span>
          ))}
        </section>
      )}

      {f.requests.length > 0 && (
        <section aria-labelledby="requests-title" className="flex flex-col gap-2 rounded-3xl border border-sky-200 bg-sky-50 p-5">
          <h2 id="requests-title" className="text-lg font-bold text-sky-900">
            Friend requests
          </h2>
          {f.requests.map((r) => (
            <div key={r.friendshipId} className="flex flex-wrap items-center gap-3">
              <Avatar name={r.name} />
              <span className="min-w-[8rem] flex-1 font-semibold">
                {r.name} <span className="font-normal text-slate-500">· Class {r.grade}</span>
              </span>
              <form action={answerRequest} className="flex basis-full gap-2 sm:basis-auto">
                <input type="hidden" name="friendshipId" value={r.friendshipId} />
                <button name="accept" value="yes" className="min-h-11 rounded-xl bg-sky-600 px-4 font-bold text-white hover:bg-sky-700">
                  Accept
                </button>
                <button name="accept" value="no" className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 font-semibold hover:bg-slate-50">
                  No thanks
                </button>
              </form>
            </div>
          ))}
        </section>
      )}

      <section aria-labelledby="squads-title" className="flex flex-col gap-3">
        <h2 id="squads-title" className="text-xl font-bold">
          Squads
        </h2>
        {f.squads.map((s) =>
          s.joined ? (
            <SquadCard
              key={s.id}
              squad={s}
              invitable={f.friends.filter((x) => !s.members.some((m) => m.studentId === x.studentId))}
            />
          ) : (
            <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-3xl border border-violet-200 bg-violet-50 p-4">
              <span aria-hidden className="text-3xl">
                {squadIcon(s.name)}
              </span>
              <span className="min-w-[10rem] flex-1">
                <span className="block font-bold text-violet-900">{s.name}</span>
                <span className="block text-sm text-violet-800">
                  {s.invitedBy ?? "A friend"} invited you · goal {s.goalDays} days a week
                </span>
              </span>
              <form action={answerSquadInvite} className="flex basis-full gap-2 sm:basis-auto">
                <input type="hidden" name="squadId" value={s.id} />
                <button name="accept" value="yes" className="min-h-11 rounded-xl bg-violet-600 px-4 font-bold text-white hover:bg-violet-700">
                  Join
                </button>
                <button name="accept" value="no" className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 font-semibold hover:bg-slate-50">
                  No thanks
                </button>
              </form>
            </div>
          ),
        )}
        <details className="rounded-3xl border border-dashed border-violet-300 bg-white p-5" open={f.squads.length === 0 && f.friends.length > 0}>
          <summary className="min-h-11 cursor-pointer content-center font-bold text-violet-700">+ Start a squad</summary>
          <p className="mt-2 mb-3 text-sm text-slate-600">
            Team up with up to 5 friends. Pick a weekly goal: when everyone hits it, your squad streak grows.
          </p>
          <CreateSquadForm />
        </details>
      </section>

      <section aria-labelledby="friends-title" className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5">
        <h2 id="friends-title" className="text-xl font-bold">
          Friends <span className="font-medium text-slate-500">· {f.friends.length}</span>
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <CodeCard code={f.code} name={name} />
          <div className="flex flex-col justify-center gap-2">
            <p className="text-sm text-slate-600">Got a friend&apos;s code? Type it here. They&apos;ll get a request to accept.</p>
            <AddFriendForm />
            {f.mode === "approve" && !f.isParent && (
              <p className="text-xs text-slate-500">Your parent okays each new friend before you&apos;re connected.</p>
            )}
          </div>
        </div>
        {f.pending.length > 0 && (
          <ul className="flex flex-col gap-1 text-sm text-slate-600">
            {f.pending.map((p) => (
              <li key={p.friendshipId} className="flex items-center gap-2">
                <Icon name="clock" className="h-4 w-4 text-slate-400" />
                <span className="flex-1">
                  {p.name}: {p.waiting === "friend" ? `waiting for ${p.name} to accept` : "waiting for a parent to okay it"}
                </span>
                <form action={removeFriend}>
                  <input type="hidden" name="friendshipId" value={p.friendshipId} />
                  <button className="text-slate-500 underline hover:text-slate-800">Cancel</button>
                </form>
              </li>
            ))}
          </ul>
        )}
        {f.friends.length > 0 && (
          <ul className="flex flex-col divide-y divide-slate-100">
            {f.friends.map((x) => (
              <li key={x.friendshipId} className="flex items-center gap-3 py-2">
                <Avatar name={x.name} />
                <span className="min-w-0 flex-1 font-semibold">
                  {x.name} <span className="font-normal text-slate-500">· Class {x.grade}</span>
                </span>
                <details className="relative">
                  <summary className="cursor-pointer list-none rounded-lg grid h-11 w-11 place-items-center text-slate-500 hover:bg-slate-100" aria-label={`More for ${x.name}`}>
                    <Icon name="more" className="h-5 w-5" />
                  </summary>
                  <form action={removeFriend} className="absolute right-0 z-10 mt-1 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                    <input type="hidden" name="friendshipId" value={x.friendshipId} />
                    <button className="whitespace-nowrap min-h-11 rounded-lg px-3 text-sm text-red-700 hover:bg-red-50">Remove friend</button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        )}
        <form action={renewCode} className="text-xs text-slate-500">
          Shared your code too widely?{" "}
          <button className="inline-flex min-h-11 items-center underline hover:text-slate-800">Get a new code</button> (friends you have stay).
        </form>
      </section>
    </>
  );
}

const MEDALS = ["🥇", "🥈", "🥉"];

function LeagueItem({ row, canCheer }: { row: LeagueRow; canCheer: boolean }) {
  return (
    <li className={`flex flex-wrap items-center gap-3 px-5 py-3 ${row.me ? "bg-amber-50" : ""}`}>
      <span className="w-8 text-center text-xl font-black text-slate-500" aria-label={`${ordinal(row.place)} place`}>
        {MEDALS[row.place - 1] ?? row.place}
      </span>
      <Avatar name={row.name} />
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-slate-900">
          {row.me ? "You" : row.name}
          <span className="ml-1.5 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-700">Lvl {row.level}</span>
        </span>
        <span className="block text-xs text-slate-500">
          {row.activeDays} {row.activeDays === 1 ? "day" : "days"} learned · {row.xp} XP
        </span>
      </span>
      <span className="text-right">
        <span className="block text-xl font-black text-slate-900">{row.points}</span>
        <span className="block text-xs text-slate-500">points</span>
      </span>
      {canCheer && (
        <form action={sendCheer} className="flex w-full justify-end gap-1 sm:w-auto" aria-label={`Cheer ${row.name}`}>
          <input type="hidden" name="friendId" value={row.studentId} />
          {row.cheered ? (
            <span className="text-xs font-medium text-emerald-700">Cheered today ✓</span>
          ) : (
            CHEER_KEYS.map((c) => (
              <button
                key={c}
                name="cheer"
                value={c}
                title={CHEERS[c].label}
                aria-label={`Send ${row.name} "${CHEERS[c].label}"`}
                className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-lg hover:scale-110 hover:bg-amber-100"
              >
                {CHEERS[c].emoji}
              </button>
            ))
          )}
        </form>
      )}
    </li>
  );
}

function SquadCard({ squad, invitable }: { squad: Squad; invitable: { studentId: string; name: string }[] }) {
  const joined = squad.members.filter((m) => m.joined);
  const met = joined.filter((m) => m.activeDays >= squad.goalDays).length;
  return (
    <article className="flex flex-col gap-3 rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-5">
      <header className="flex items-center gap-3">
        <span aria-hidden className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-3xl shadow-sm">
          {squadIcon(squad.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-extrabold text-violet-900">{squad.name}</h3>
          <p className="text-sm text-violet-800">
            Goal: everyone learns {squad.goalDays} days a week · {met} of {joined.length} there
          </p>
        </div>
        <span className="flex flex-col items-center rounded-2xl bg-white px-3 py-1.5 shadow-sm" title="Weeks in a row everyone met the goal">
          <span className="flex items-center gap-1 text-xl font-black text-orange-600">
            <Icon name="flame" className="h-5 w-5" />
            {squad.streak}
          </span>
          <span className="text-xs font-semibold text-slate-500">week streak</span>
        </span>
      </header>
      <ul className="flex flex-col gap-2">
        {squad.members.map((m) => (
          <li key={m.studentId} className="flex items-center gap-3">
            <Avatar name={m.name} small />
            <span className="w-20 truncate text-sm font-semibold">{m.me ? "You" : m.name}</span>
            {m.joined ? (
              <>
                <span className="flex flex-1 gap-1" aria-label={`${m.activeDays} of ${squad.goalDays} days`}>
                  {Array.from({ length: squad.goalDays }, (_, i) => (
                    <span
                      key={i}
                      className={`h-3 flex-1 rounded-full ${i < m.activeDays ? "bg-gradient-to-r from-violet-500 to-fuchsia-500" : "bg-violet-200/70"}`}
                    />
                  ))}
                </span>
                <span className="w-6 text-right text-sm">{m.activeDays >= squad.goalDays ? "✅" : m.today ? "🔥" : ""}</span>
              </>
            ) : (
              <span className="flex-1 text-sm text-slate-500">invited</span>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <InviteForm squadId={squad.id} friends={squad.members.length < 6 ? invitable : []} />
        <form action={leaveSquad}>
          <input type="hidden" name="squadId" value={squad.id} />
          <button className="text-sm text-slate-500 underline hover:text-slate-800">Leave squad</button>
        </form>
      </div>
    </article>
  );
}
