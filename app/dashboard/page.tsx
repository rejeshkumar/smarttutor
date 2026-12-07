import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { isAdmin } from "@/lib/admin/auth";
import { flattenPages, getChapterBySlug, listCurriculum } from "@/lib/curriculum/repository";
import { completionRatio } from "@/lib/progress/resume";
import { getActiveStudent, isLearnerAccount, listAccessibleStudents } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";
import { AddStudentForm } from "./AddStudentForm";
import { selectStudent } from "./actions";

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
  if (active) {
    const { data: progress } = await supabase
      .from("lesson_progress")
      .select("lesson_page_id, completion_status, last_seen_at, chapter_id")
      .eq("student_id", active.id);
    for (const version of curriculum) {
      for (const ch of version.chapters) {
        const chapter = await getChapterBySlug(supabase, ch.slug);
        if (!chapter) continue;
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

  return (
    <>
      <AppHeader studentName={active?.displayName} showAdmin={admin} showParent={!learner} />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-10">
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
              Chapters
            </h2>
            {curriculum.length === 0 && (
              <p className="text-slate-600">
                No subjects are published for Grade {active.gradeLevel} yet. Check back soon.
              </p>
            )}
            {curriculum.map((version) => (
              <div key={version.id} className="flex flex-col gap-3">
                <p className="text-sm text-slate-500">
                  {version.board} · Grade {version.grade} · {version.subject} ({version.textbook})
                </p>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {version.chapters.map((ch) => {
                    const pct = Math.round((chapterProgress.get(ch.id) ?? 0) * 100);
                    return (
                      <li key={ch.id}>
                        <Link
                          href={`/learn/${ch.slug}`}
                          className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-brand-600"
                        >
                          <span className="text-sm font-semibold text-brand-700">Chapter {ch.chapter_number}</span>
                          <span className="text-lg font-semibold">{ch.title}</span>
                          <span className="h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden>
                            <span className="block h-full bg-brand-600" style={{ width: `${pct}%` }} />
                          </span>
                          <span className="text-sm text-slate-600">
                            {pct === 0 ? "Not started" : pct === 100 ? "Completed" : `${pct}% complete · Resume`}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
