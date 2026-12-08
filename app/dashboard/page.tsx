import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { isAdmin } from "@/lib/admin/auth";
import { flattenPages, getChapterBySlug, listCurriculum } from "@/lib/curriculum/repository";
import { completionRatio } from "@/lib/progress/resume";
import { getActiveStudent, isLearnerAccount, listAccessibleStudents } from "@/lib/students/active";
import { SUBJECT_COOKIE, pickSubject } from "@/lib/curriculum/subject-choice";
import { createServerSupabase } from "@/lib/supabase/server";
import { AddStudentForm } from "./AddStudentForm";
import { SubjectChapters, type SubjectGroup } from "./SubjectChapters";
import { selectStudent } from "./actions";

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
  // Each learner sees only the subjects configured for their own class.
  const curriculum = active ? await listCurriculum(supabase, { grade: active.gradeLevel }) : [];

  // Progress per chapter for the active learner
  const chapterProgress = new Map<string, number>();
  const lastActivity = new Map<string, string>(); // curriculum version id -> latest last_seen_at
  let note: { message: string; href: string | null } | null = null;
  await io(); // the note window depends on the current time
  const noteSince = new Date();
  noteSince.setDate(noteSince.getDate() - NOTE_DAYS);
  if (active) {
    const [{ data: progress }, { data: nudge }] = await Promise.all([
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
    ]);
    // A note from the SmartTutor team shows until the learner opens a lesson after it.
    const latest = (progress ?? []).reduce<{ last_seen_at: string; chapter_id: string } | null>(
      (acc, p) => (!acc || p.last_seen_at > acc.last_seen_at ? p : acc),
      null,
    );
    if (nudge && (!latest || Date.parse(latest.last_seen_at) < Date.parse(nudge.created_at))) {
      const slug = latest && curriculum.flatMap((v) => v.chapters).find((c) => c.id === latest.chapter_id)?.slug;
      note = { message: nudge.message, href: slug ? `/learn/${slug}` : null };
    }
    for (const version of curriculum) {
      for (const ch of version.chapters) {
        const chapter = await getChapterBySlug(supabase, ch.slug);
        if (!chapter) continue;
        for (const p of progress ?? []) {
          if (p.chapter_id === ch.id && p.last_seen_at && p.last_seen_at > (lastActivity.get(version.id) ?? "")) {
            lastActivity.set(version.id, p.last_seen_at);
          }
        }
        const pages = flattenPages(chapter);
        chapterProgress.set(
          ch.id,
          completionRatio(
            pages,
            (progress ?? [])
              .filter((p) => p.chapter_id === ch.id)
              .map((p) => ({
                lessonPageId: p.lesson_page_id,
                completionStatus: p.completion_status,
                lastSeenAt: p.last_seen_at,
              })),
          ),
        );
      }
    }
  }

  const groups: SubjectGroup[] = curriculum.map((version) => ({
    id: version.id,
    subject: version.subject,
    textbook: version.textbook,
    board: version.board,
    grade: version.grade,
    chapters: version.chapters.map((ch) => ({
      id: ch.id,
      slug: ch.slug,
      number: ch.chapter_number,
      title: ch.title,
      pct: Math.round((chapterProgress.get(ch.id) ?? 0) * 100),
    })),
  }));
  const remembered = (await cookies()).get(SUBJECT_COOKIE)?.value;
  const initialSubjectId = pickSubject(
    groups.map((g) => ({ id: g.id, subject: g.subject, lastActivity: lastActivity.get(g.id) ?? null })),
    remembered ? decodeURIComponent(remembered) : undefined,
  );

  return (
    <>
      <AppHeader studentName={active?.displayName} showAdmin={admin} showParent={!learner} />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-10">
        {note && (
          <aside
            aria-label="A note from the SmartTutor team"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-brand-50 px-5 py-4"
          >
            <p className="min-w-0 flex-[1_1_20rem] text-brand-700">{note.message}</p>
            {note.href && (
              <Link href={note.href} className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
                Continue
              </Link>
            )}
          </aside>
        )}
        <section aria-labelledby="learners" className="flex flex-col gap-4">
          <h1 id="learners" className="text-2xl font-bold">
            Learners
          </h1>
          {students.length === 0 ? (
            <p className="text-slate-600">{learner ? "Your account isn't linked to a learner yet." : "Add your child to get started."}</p>
          ) : (
            <ul className="flex flex-wrap gap-3">
              {students.map((s) =>
                s.authUserId && s.authUserId !== userId ? (
                  <li key={s.id}>
                    <Link
                      href="/parent"
                      title="This child signs in with their own login. Follow their progress in the Parent view."
                      className="inline-block rounded-full border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
                    >
                      {s.displayName} · Grade {s.gradeLevel} · own login
                    </Link>
                  </li>
                ) : (
                <li key={s.id}>
                  <form action={selectStudent}>
                    <input type="hidden" name="studentId" value={s.id} />
                    <button
                      type="submit"
                      aria-pressed={active?.id === s.id}
                      className={`rounded-full border px-4 py-2 text-sm font-medium ${
                        active?.id === s.id
                          ? "border-brand-600 bg-brand-50 text-brand-700"
                          : "border-slate-300 bg-white hover:bg-slate-100"
                      }`}
                    >
                      {s.displayName} · Grade {s.gradeLevel}
                    </button>
                  </form>
                </li>
                ),
              )}
            </ul>
          )}
          {!learner && <AddStudentForm />}
        </section>

        {active && (
          <section aria-labelledby="chapters" className="flex flex-col gap-4">
            <h2 id="chapters" className="text-xl font-bold">
              {groups.length > 1 ? "Subjects" : "Chapters"}
            </h2>
            {curriculum.length === 0 && (
              <p className="text-slate-600">
                No subjects are published for Grade {active.gradeLevel} yet. Check back soon.
              </p>
            )}
            {initialSubjectId && (
              <SubjectChapters key={active.id} groups={groups} initialId={initialSubjectId} />
            )}
          </section>
        )}
      </main>
    </>
  );
}
