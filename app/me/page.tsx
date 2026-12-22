import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { BuddyStylePicker } from "@/components/buddy/BuddyStylePicker";
import { FriendsCard } from "@/components/friends/FriendsCard";
import { AppHeader } from "@/components/layout/AppHeader";
import { LearnerSwitch } from "@/components/layout/LearnerSwitch";
import { TabsLoading } from "@/components/layout/TabsLoading";
import { Avatar } from "@/components/look/Avatar";
import { SoundToggle } from "@/components/look/SoundToggle";
import { MotivationCard } from "@/components/motivation/MotivationCard";
import { WeekStrip } from "@/components/motivation/WeekStrip";
import { Icon } from "@/components/ui/Icon";
import { loadFriends } from "@/lib/friends/load";
import { loadLook } from "@/lib/look/load";
import { loadMotivation } from "@/lib/motivation/load";
import { lastSevenDays } from "@/lib/parent/report";
import { listAccessibleStudents } from "@/lib/students/active";
import { requireLearner } from "@/lib/students/session";

/** Me: streak, level, friends, and how the app looks, talks and sounds. */
export default function MePage() {
  return (
    <Suspense fallback={<TabsLoading tab="me" />}>
      <Me />
    </Suspense>
  );
}

async function Me() {
  await io(); // streaks and the last seven days depend on the current time
  const { supabase, userId, active, admin, learner } = await requireLearner();
  const days = lastSevenDays(new Date());
  const [motivation, friends, look, { data: daily }, students] = await Promise.all([
    loadMotivation(supabase, active.id),
    loadFriends(supabase, active.id),
    loadLook(supabase, active.id),
    supabase.from("learning_time_daily").select("day, seconds").eq("student_id", active.id).gte("day", days[0]),
    listAccessibleStudents(supabase),
  ]);
  const seconds = new Map((daily ?? []).map((d) => [d.day, d.seconds]));
  const row = "flex min-h-14 items-center justify-between gap-3 px-4 font-medium text-slate-900 hover:bg-slate-50";
  return (
    <>
      <AppHeader studentId={active.id} studentName={active.displayName} showAdmin={admin} showParent={!learner} tab="me" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-5 sm:px-6 sm:py-10">
        <div className="flex items-center gap-4">
          <Avatar avatar={look?.avatar ?? null} name={active.displayName} size="md" />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold">{active.displayName}</h1>
            <p className="text-slate-600">Class {active.gradeLevel}</p>
          </div>
        </div>
        {!learner && students.length > 1 && <LearnerSwitch students={students} activeId={active.id} userId={userId} />}
        <WeekStrip days={days.map((day) => ({ day, seconds: seconds.get(day) ?? 0 }))} />
        {motivation && <MotivationCard m={motivation} />}
        {friends && <FriendsCard f={friends} />}
        <section aria-labelledby="settings" className="flex flex-col gap-2">
          <h2 id="settings" className="text-lg font-semibold">
            Make it yours
          </h2>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <Link href="/style" className={row}>
              Avatar and theme <Icon name="chevronRight" className="h-5 w-5 text-slate-400" />
            </Link>
            <div className="p-4">
              <BuddyStylePicker studentId={active.id} value={active.buddyStyle} />
            </div>
            <SoundToggle variant="switch" className="min-h-14 rounded-none px-4" />
          </div>
        </section>
        {!learner && (
          <Link href="/parent" className={`${row} rounded-2xl border border-slate-200 bg-white`}>
            Parent view <Icon name="chevronRight" className="h-5 w-5 text-slate-400" />
          </Link>
        )}
      </main>
    </>
  );
}
