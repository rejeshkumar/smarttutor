import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { HomeBuddy } from "@/components/buddy/HomeBuddy";
import { AppHeader } from "@/components/layout/AppHeader";
import { LearnerSwitch } from "@/components/layout/LearnerSwitch";
import { TabsLoading } from "@/components/layout/TabsLoading";
import { PreviewNote } from "@/components/learn/PreviewNote";
import { SendWaitingPages } from "@/components/lesson/SendWaitingPages";
import { Celebration } from "@/components/motivation/Celebration";
import { StreakChip } from "@/components/motivation/StreakChip";
import { isAdmin } from "@/lib/admin/auth";
import { loadLearning } from "@/lib/curriculum/learning";
import { loadFriends } from "@/lib/friends/load";
import { loadChallengeStatus, loadMotivation } from "@/lib/motivation/load";
import { celebration, type Motivation } from "@/lib/motivation/summary";
import { indiaDay } from "@/lib/parent/report";
import { parseCards, parseToday } from "@/lib/revision/cards";
import { getActiveStudent, isLearnerAccount, listAccessibleStudents, type StudentSummary } from "@/lib/students/active";
import { createServerSupabase, type ServerSupabase } from "@/lib/supabase/server";
import { buildToday } from "@/lib/today/list";
import { AddStudentForm } from "./AddStudentForm";
import { ContinueCard } from "./ContinueCard";
import { PlacesPrompt } from "./PlacesPrompt";
import { TodayCard } from "./TodayCard";

/** How long a note from the SmartTutor team can show on Home. */
const NOTE_DAYS = 14;

export default function DashboardPage() {
  return (
    <Suspense fallback={<TabsLoading tab="home" />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await io(); // streaks, sign-in checks and the challenge clock depend on the current time
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");

  const userId = claims.claims.sub;
  const [students, active, admin, learner] = await Promise.all([
    listAccessibleStudents(supabase),
    getActiveStudent(supabase),
    isAdmin(supabase),
    isLearnerAccount(supabase),
  ]);
  const now = new Date();
  const [home, askPlaces] = await Promise.all([
    active ? loadHome(supabase, active, admin, now) : null,
    // Ask a parent once for their city and children's schools, for counting where SmartTutor is used.
    !learner && students.length > 0 ? placesToAsk(supabase, userId) : null,
  ]);
  const learning = home?.learning;

  return (
    <>
      <AppHeader
        studentId={active?.id}
        studentName={active?.displayName}
        showAdmin={admin}
        showParent={!learner}
        classPreview={
          admin && active && learning
            ? { grade: learning.grade, ownGrade: active.gradeLevel, drafts: learning.includeDrafts }
            : undefined
        }
        tab={active ? "home" : undefined}
        meDot={home?.invites}
        chip={home?.motivation && <StreakChip m={home.motivation} />}
      />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-5 sm:px-6 sm:py-10">
        <h1 className="sr-only">Home</h1>
        {active && learning?.previewing && (
          <PreviewNote grade={learning.grade} drafts={learning.includeDrafts} ownGrade={active.gradeLevel} />
        )}

        {students.length === 0 && (
          <section aria-labelledby="learners" className="flex flex-col gap-4">
            <h2 id="learners" className="text-2xl font-bold">
              {learner ? "Welcome" : "Add your child to get started"}
            </h2>
            {learner ? <p className="text-slate-600">Your account isn&apos;t linked to a learner yet.</p> : <AddStudentForm />}
          </section>
        )}
        {!learner && (students.length > 1 || (students.length > 0 && !active)) && (
          <LearnerSwitch students={students} activeId={active?.id} userId={userId} />
        )}

        {active && home && (
          <>
            <HomeBuddy
              key={active.id}
              studentId={active.id}
              name={active.displayName}
              style={active.buddyStyle}
              motivation={home.motivation}
              allDone={home.today.allDone}
              day={indiaDay(now)}
            />
            {home.note && (
              <aside aria-label="A note from the SmartTutor team" className="rounded-2xl border border-brand-100 bg-brand-50 px-5 py-4 text-brand-700">
                {home.note}
              </aside>
            )}
            {home.learning.resume ? (
              <ContinueCard target={home.learning.resume} doneToday={home.today.pageDone} />
            ) : home.learning.groups.length === 0 ? (
              <p className="text-slate-600">
                {home.learning.includeDrafts
                  ? `There are no subjects for Grade ${home.learning.grade} yet, published or draft.`
                  : `No subjects are published for Grade ${home.learning.grade} yet. Check back soon.`}
              </p>
            ) : (
              <Link
                href="/learn"
                className="flex min-h-16 items-center rounded-3xl bg-brand-600 px-5 text-lg font-semibold text-white hover:bg-brand-700"
              >
                Pick a chapter
              </Link>
            )}
            <TodayCard today={home.today} />
          </>
        )}
        {askPlaces && <PlacesPrompt city={askPlaces.city} childList={askPlaces.children} />}
      </main>
      {active && <SendWaitingPages studentId={active.id} />}
      {active && home?.motivation && !home.learning.previewing && <CelebrateOnce studentId={active.id} m={home.motivation} />}
    </>
  );
}

async function loadHome(supabase: ServerSupabase, active: StudentSummary, admin: boolean, now: Date) {
  const noteSince = new Date(now);
  noteSince.setDate(noteSince.getDate() - NOTE_DAYS);
  const [learning, { data: nudge }, motivation, challenge, { data: rev }, { data: cards }, friends] = await Promise.all([
    loadLearning(supabase, active, admin, now),
    supabase
      .from("student_nudges")
      .select("message, created_at")
      .eq("student_id", active.id)
      .eq("in_app", true)
      .gte("created_at", noteSince.toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    loadMotivation(supabase, active.id),
    loadChallengeStatus(supabase, active.id),
    supabase.rpc("revision_today", { p_student_id: active.id }),
    supabase.rpc("next_revision_cards", { p_student_id: active.id, p_limit: 1 }),
    loadFriends(supabase, active.id),
  ]);
  // A note from the SmartTutor team shows until the learner opens a lesson after it.
  const seen = nudge && learning.lastSeenAt && Date.parse(learning.lastSeenAt) >= Date.parse(nudge.created_at);
  return {
    learning,
    motivation,
    note: nudge && !seen ? nudge.message : null,
    invites: friends?.on === true && friends.requests.length + friends.squads.filter((s) => !s.joined).length > 0,
    today: buildToday({
      pagesToday: learning.pagesToday,
      hasNextPage: learning.resume !== null,
      revision: parseToday(rev),
      cardsWaiting: parseCards(cards).length > 0,
      challenge,
    }),
  };
}

function CelebrateOnce({ studentId, m }: { studentId: string; m: Motivation }) {
  const c = celebration(m);
  return c ? <Celebration studentId={studentId} level={m.level} levelUp={c.levelUp} badges={c.badges} /> : null;
}

/** The family's city and schools, if this parent has not been asked for them yet. */
async function placesToAsk(supabase: ServerSupabase, userId: string) {
  const { data: family } = await supabase
    .from("families")
    .select("id, city, place_asked_at")
    .eq("owner_user_id", userId)
    .maybeSingle();
  if (!family || family.place_asked_at) return null;
  const { data: kids } = await supabase
    .from("students")
    .select("id, display_name, school")
    .eq("family_id", family.id)
    .order("created_at");
  if (!kids?.length) return null;
  return { city: family.city, children: kids.map((k) => ({ id: k.id, name: k.display_name, school: k.school })) };
}
