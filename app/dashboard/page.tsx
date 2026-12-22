import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { isAdmin } from "@/lib/admin/auth";
import { flattenPages, listChapterTrees, listCurriculum } from "@/lib/curriculum/repository";
import { lastSevenDays } from "@/lib/parent/report";
import { pickContinue, type ContinueChapter, type ContinueTarget } from "@/lib/progress/continue";
import { completionRatio } from "@/lib/progress/resume";
import { getActiveStudent, isLearnerAccount, listAccessibleStudents } from "@/lib/students/active";
import { getAdminPreview } from "@/lib/curriculum/preview";
import { SUBJECT_COOKIE, pickSubject } from "@/lib/curriculum/subject-choice";
import { createServerSupabase } from "@/lib/supabase/server";
import { ChallengeCard } from "@/components/motivation/ChallengeCard";
import { Celebration } from "@/components/motivation/Celebration";
import { HomeBuddy } from "@/components/buddy/HomeBuddy";
import { MotivationCard } from "@/components/motivation/MotivationCard";
import { FriendsCard } from "@/components/friends/FriendsCard";
import { loadFriends } from "@/lib/friends/load";
import type { FriendsHome } from "@/lib/friends/home";
import { RevisionCard } from "@/components/motivation/RevisionCard";
import { parseToday, type RevisionToday } from "@/lib/revision/cards";
import { loadChallengeStatus, loadMotivation, type ChallengeStatus } from "@/lib/motivation/load";
import { celebration, type Motivation } from "@/lib/motivation/summary";
import { ReadyCard } from "@/components/ready/ReadyCard";
import { PapersCard } from "@/components/papers/PapersCard";
import { isMathsSubject, isScienceSubject } from "@/lib/exam/subject-style";
import { loadReadiness, type Readiness } from "@/lib/ready/load";
import { SendWaitingPages } from "@/components/lesson/SendWaitingPages";
import { AddStudentForm } from "./AddStudentForm";
import { PlacesPrompt } from "./PlacesPrompt";
import { ContinueCard } from "./ContinueCard";
import { SubjectChapters, type SubjectGroup } from "./SubjectChapters";
import { WeekStrip } from "./WeekStrip";
import { clearClassPreview, selectStudent } from "./actions";

/** How long a note from the SmartTutor team can show on the dashboard. */
const NOTE_DAYS = 14;

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Dashboard />
    </Suspense>
  );
}

function PageLoading() {
  return <p className="mx-auto max-w-5xl px-6 py-10 text-slate-500">Loading…</p>;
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
  // Each learner sees only the subjects configured for their own class. An admin can preview
  // another class, and subjects that are not published yet (see the profile menu).
  const preview = admin ? await getAdminPreview(supabase, true) : null;
  const grade = preview?.grade ?? active?.gradeLevel ?? null;
  const includeDrafts = preview?.drafts ?? false;
  const previewing = Boolean(active && preview && (grade !== active.gradeLevel || includeDrafts));
  const curriculum = active && grade ? await listCurriculum(supabase, { grade, includeDrafts }) : [];

  // Progress per chapter for the active learner
  const chapterProgress = new Map<string, number>();
  const lastActivity = new Map<string, string>(); // curriculum version id -> latest last_seen_at
  let note: { message: string; href: string | null } | null = null;
  let resume: ContinueTarget | null = null;
  let week: { day: string; seconds: number }[] = [];
  let motivation: Motivation | null = null;
  let challenge: ChallengeStatus | null = null;
  let friends: FriendsHome | null = null;
  let ready: Readiness | null = null;
  let revision: RevisionToday | null = null;
  const now = new Date();
  const noteSince = new Date(now);
  noteSince.setDate(noteSince.getDate() - NOTE_DAYS);
  if (active) {
    const days = lastSevenDays(now);
    const [{ data: progress }, { data: nudge }, { data: daily }, trees, m, c, { data: rev }, r, fr] = await Promise.all([
      supabase
        .from("lesson_progress")
        .select("lesson_page_id, completion_status, last_seen_at, chapter_id")
        .eq("student_id", active.id),
      supabase
        .from("student_nudges")
        .select("message, created_at")
        .eq("student_id", active.id)
        .eq("in_app", true)
        .gte("created_at", noteSince.toISOString())
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from("learning_time_daily").select("day, seconds").eq("student_id", active.id).gte("day", days[0]),
      listChapterTrees(
        supabase,
        curriculum.map((v) => v.id),
        { includeDrafts },
      ),
      loadMotivation(supabase, active.id),
      loadChallengeStatus(supabase, active.id),
      supabase.rpc("revision_today", { p_student_id: active.id }),
      // The score is for the learner's own class, not an admin's class preview.
      previewing ? Promise.resolve(null) : loadReadiness(supabase, active, now),
      loadFriends(supabase, active.id),
    ]);
    motivation = m;
    ready = r;
    challenge = c;
    friends = fr;
    revision = parseToday(rev);
    const seconds = new Map((daily ?? []).map((d) => [d.day, d.seconds]));
    week = days.map((day) => ({ day, seconds: seconds.get(day) ?? 0 }));

    // A note from the SmartTutor team shows until the learner opens a lesson after it.
    const latest = (progress ?? []).reduce<{
      last_seen_at: string;
      chapter_id: string;
    } | null>((acc, p) => (!acc || p.last_seen_at > acc.last_seen_at ? p : acc), null);
    if (nudge && (!latest || Date.parse(latest.last_seen_at) < Date.parse(nudge.created_at))) {
      const slug = latest && curriculum.flatMap((v) => v.chapters).find((c) => c.id === latest.chapter_id)?.slug;
      note = { message: nudge.message, href: slug ? `/learn/${slug}` : null };
    }

    const refs = (progress ?? []).map((p) => ({
      chapterId: p.chapter_id,
      lessonPageId: p.lesson_page_id,
      completionStatus: p.completion_status,
      lastSeenAt: p.last_seen_at,
    }));
    const continueChapters: ContinueChapter[] = [];
    for (const version of curriculum) {
      for (const p of refs) {
        if (version.chapters.some((c) => c.id === p.chapterId) && p.lastSeenAt > (lastActivity.get(version.id) ?? "")) {
          lastActivity.set(version.id, p.lastSeenAt);
        }
      }
      for (const { chapter } of trees.filter((t) => t.versionId === version.id)) {
        chapterProgress.set(
          chapter.id,
          completionRatio(
            flattenPages(chapter),
            refs.filter((p) => p.chapterId === chapter.id),
          ),
        );
        continueChapters.push({
          id: chapter.id,
          slug: chapter.slug,
          number: chapter.chapterNumber,
          title: chapter.title,
          subjectId: version.id,
          subject: version.subject,
          sections: chapter.sections.map((s) => ({
            id: s.id,
            code: s.code,
            title: s.title,
            pages: s.pages,
          })),
        });
      }
    }
    resume = pickContinue(continueChapters, refs);
  }

  const groups: SubjectGroup[] = curriculum.map((version) => ({
    id: version.id,
    subject: version.subject,
    textbook: version.textbook,
    board: version.board,
    grade: version.grade,
    draft: version.status !== "published",
    chapters: version.chapters.map((ch) => ({
      id: ch.id,
      slug: ch.slug,
      number: ch.chapter_number,
      title: ch.title,
      pct: Math.round((chapterProgress.get(ch.id) ?? 0) * 100),
      current: resume?.started === true && resume.chapter.slug === ch.slug,
    })),
  }));
  const remembered = (await cookies()).get(SUBJECT_COOKIE)?.value;
  const initialSubjectId = pickSubject(
    groups.map((g) => ({
      id: g.id,
      subject: g.subject,
      lastActivity: lastActivity.get(g.id) ?? null,
    })),
    remembered ? decodeURIComponent(remembered) : undefined,
  );

  const switchable = !learner && (students.length > 1 || !active);
  // Ask a parent once for their city and children's schools, for counting where SmartTutor is used.
  const askPlaces = !learner && students.length > 0 ? await placesToAsk(supabase, userId) : null;

  return (
    <>
      <AppHeader
        studentId={active?.id}
        studentName={active?.displayName}
        showAdmin={admin}
        showParent={!learner}
        classPreview={
          admin && active && grade ? { grade, ownGrade: active.gradeLevel, drafts: includeDrafts } : undefined
        }
      />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-10">
        {previewing && grade && (
          <aside
            aria-label="Admin preview"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4"
          >
            <p className="min-w-0 flex-[1_1_20rem] text-amber-900">
              <strong>Admin preview:</strong> you&apos;re seeing Grade {grade} as a learner
              {includeDrafts ? ", including subjects that aren't published yet" : ""}. Learners don&apos;t see this.
            </p>
            <form action={clearClassPreview}>
              <button
                type="submit"
                className="rounded-lg border border-amber-400 bg-white px-4 py-2 font-semibold text-amber-900 hover:bg-amber-100"
              >
                Back to Grade {active?.gradeLevel}
              </button>
            </form>
          </aside>
        )}

        {note && (
          <aside
            aria-label="A note from the SmartTutor team"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-brand-50 px-5 py-4"
          >
            <p className="min-w-0 flex-[1_1_20rem] text-brand-700">{note.message}</p>
            {note.href && (
              <Link
                href={note.href}
                className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
              >
                Continue
              </Link>
            )}
          </aside>
        )}

        {askPlaces && <PlacesPrompt city={askPlaces.city} childList={askPlaces.children} />}

        {students.length === 0 ? (
          <section aria-labelledby="learners" className="flex flex-col gap-4">
            <h1 id="learners" className="text-2xl font-bold">
              {learner ? "Welcome" : "Add your child to get started"}
            </h1>
            {learner ? (
              <p className="text-slate-600">Your account isn&apos;t linked to a learner yet.</p>
            ) : (
              <AddStudentForm />
            )}
          </section>
        ) : (
          <>
            {active && (
              <section aria-labelledby="hello" className="flex flex-col gap-3">
                <h1 id="hello" className="text-2xl font-bold sm:text-3xl">
                  Hi {active.displayName}
                </h1>
                <HomeBuddy
                  key={active.id}
                  studentId={active.id}
                  name={active.displayName}
                  style={active.buddyStyle}
                  motivation={motivation}
                  day={now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })}
                />
                <WeekStrip days={week} />
              </section>
            )}
            {switchable && (
              <nav aria-label="Choose a learner" className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-slate-500">Learning as</span>
                {students.map((s) =>
                  s.authUserId && s.authUserId !== userId ? (
                    <Link
                      key={s.id}
                      href="/parent"
                      title="This child signs in with their own login. Follow their progress in the Parent view."
                      className="rounded-full border border-dashed border-slate-300 px-3 py-1.5 text-slate-600 hover:bg-slate-100"
                    >
                      {s.displayName} · own login
                    </Link>
                  ) : (
                    <form key={s.id} action={selectStudent}>
                      <input type="hidden" name="studentId" value={s.id} />
                      <button
                        type="submit"
                        aria-pressed={active?.id === s.id}
                        className={`rounded-full border px-3 py-1.5 font-medium ${
                          active?.id === s.id
                            ? "border-brand-600 bg-brand-50 text-brand-700"
                            : "border-slate-300 bg-white hover:bg-slate-100"
                        }`}
                      >
                        {s.displayName}
                      </button>
                    </form>
                  ),
                )}
              </nav>
            )}
          </>
        )}

        {active && motivation && <MotivationCard m={motivation} />}
        {active && resume && <ContinueCard target={resume} />}
        {active && ready && ready.subjects.length > 0 && <ReadyCard ready={ready} />}
        {active && challenge && <ChallengeCard status={challenge} />}
        {active && friends && !previewing && <FriendsCard f={friends} />}
        {active && curriculum.length > 0 && <RevisionCard today={revision} />}
        {active && curriculum.some((v) => isMathsSubject(v.subject) || isScienceSubject(v.subject)) && <PapersCard />}

        {active && (
          <section aria-labelledby="chapters" className="flex flex-col gap-4">
            <h2 id="chapters" className="sr-only">
              Chapters
            </h2>
            {curriculum.length === 0 && (
              <p className="text-slate-600">
                {includeDrafts
                  ? `There are no subjects for Grade ${grade} yet, published or draft.`
                  : `No subjects are published for Grade ${grade} yet. Check back soon.`}
              </p>
            )}
            {initialSubjectId && (
              <SubjectChapters
                key={`${active.id}-${grade}-${includeDrafts}`}
                groups={groups}
                initialId={initialSubjectId}
              />
            )}
          </section>
        )}
      </main>
      {active && <SendWaitingPages studentId={active.id} />}
      {active && motivation && !previewing && <CelebrateOnce studentId={active.id} m={motivation} />}
    </>
  );
}

function CelebrateOnce({ studentId, m }: { studentId: string; m: Motivation }) {
  const c = celebration(m);
  return c ? <Celebration studentId={studentId} level={m.level} levelUp={c.levelUp} badges={c.badges} /> : null;
}

/** The family's city and schools, if this parent has not been asked for them yet. */
async function placesToAsk(supabase: Awaited<ReturnType<typeof createServerSupabase>>, userId: string) {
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
