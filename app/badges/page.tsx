import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { Medal } from "@/components/motivation/Medal";
import { ShareButton } from "@/components/motivation/ShareButton";
import { Icon } from "@/components/ui/Icon";
import { isAdmin } from "@/lib/admin/auth";
import { BADGES } from "@/lib/motivation/badges";
import { levelProgress } from "@/lib/motivation/levels";
import { loadMotivation } from "@/lib/motivation/load";
import { getActiveStudent, isLearnerAccount } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";

export default function BadgesPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading…</p>}>
      <Badges />
    </Suspense>
  );
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

async function Badges() {
  await io(); // streaks, sign-in checks and the challenge clock depend on the current time
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const [active, admin, learner] = await Promise.all([getActiveStudent(supabase), isAdmin(supabase), isLearnerAccount(supabase)]);
  if (!active) redirect("/dashboard");
  const m = await loadMotivation(supabase, active.id);
  const header = <AppHeader studentId={active.id} studentName={active.displayName} showAdmin={admin} showParent={!learner} tab="me" />;
  if (!m) {
    return (
      <>
        {header}
        <p className="mx-auto max-w-3xl px-6 py-10 text-slate-600">Your badges couldn&apos;t load. Try again in a moment.</p>
      </>
    );
  }
  const lvl = levelProgress(m.xp);
  const earned = new Map(m.badges.map((b) => [b.badge.key, b.earnedAt]));
  const stats = [
    { label: "Best streak", value: `${m.bestStreak} ${m.bestStreak === 1 ? "day" : "days"}` },
    { label: "XP this week", value: m.xpWeek },
    { label: "Pages done", value: m.pages },
    { label: "Quick checks passed", value: m.quickChecks },
  ];

  return (
    <>
      {header}
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:py-10">
        <Link href="/me" className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-slate-600 hover:text-slate-900">
          <Icon name="chevronLeft" className="h-4 w-4" /> Me
        </Link>

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-700 p-6 text-white shadow-xl">
          <div className="flex items-center gap-5">
            <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-4xl font-black shadow-lg ring-4 ring-white/50">
              {lvl.level}
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold">
                Level {lvl.level} · {lvl.title}
              </h1>
              <p className="text-white">
                {m.xp} XP · {lvl.toNext} XP to level {lvl.level + 1}
              </p>
            </div>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/25" aria-hidden>
            <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-orange-400" style={{ width: `${Math.max(lvl.pct, 3)}%` }} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 font-semibold">
              <Icon name="flame" className="h-5 w-5 text-amber-300" /> {m.streak}-day streak
            </span>
            <ShareButton
              card="kind=level"
              text={`I'm level ${lvl.level} on SmartTutor with a ${m.streak}-day streak!`}
              label="Share my level"
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-white/15 px-4 font-semibold text-white ring-1 ring-white/40 hover:bg-white/25"
            />
            <Link
              href="/style"
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-white px-4 font-semibold text-violet-700 hover:bg-white/90"
            >
              <Icon name="palette" className="h-5 w-5" /> Avatar and theme
            </Link>
          </div>
        </section>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-4">
              <dt className="text-xs text-slate-500">{s.label}</dt>
              <dd className="text-xl font-bold text-slate-900">{s.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="badges-title" className="flex flex-col gap-3">
          <h2 id="badges-title" className="text-xl font-bold">
            Badges <span className="font-medium text-slate-500">· {m.badges.length} of {BADGES.length}</span>
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {BADGES.map((b) => {
              const at = earned.get(b.key);
              return (
                <li
                  key={b.key}
                  className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-center ${
                    at ? "border-slate-200 bg-white" : "border-dashed border-slate-300 bg-slate-50"
                  }`}
                >
                  <Medal badge={b} locked={!at} />
                  <p className={`font-semibold ${at ? "text-slate-900" : "text-slate-500"}`}>{b.name}</p>
                  <p className="text-xs text-slate-500">{b.how}</p>
                  {at ? (
                    <>
                      <p className="text-xs font-medium text-emerald-700">Earned {dateFmt.format(new Date(at))}</p>
                      <ShareButton
                        card={`kind=badge&badge=${b.key}`}
                        text={`I earned the ${b.name} badge on SmartTutor!`}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-violet-700 hover:bg-violet-50"
                      />
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          <h2 className="mb-2 text-base font-semibold text-slate-900">How to earn XP</h2>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>Finish a page: 10 XP</li>
            <li>Pass a quick check: 20 XP (once per section)</li>
            <li>Hand in a chapter test: 30 XP + up to 70 for your marks</li>
            <li>Daily challenge: 20 XP right, up to 10 more for speed, 5 XP for trying</li>
          </ul>
          <p className="mt-2">
            Your streak grows each day you learn for a minute or take the daily challenge. Miss one day and the streak freeze
            saves it, once a week.
          </p>
        </section>
      </main>
    </>
  );
}
