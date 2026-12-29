import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { GuessPapersCard } from "@/components/papers/GuessPapersCard";
import { PaperMaker } from "@/components/papers/PaperMaker";
import { Icon } from "@/components/ui/Icon";
import { previewIncludesDrafts } from "@/lib/curriculum/preview";
import { listCurriculum } from "@/lib/curriculum/repository";
import { formatMarks, percent } from "@/lib/exam/paper";
import { isMathsSubject, isScienceSubject } from "@/lib/exam/subject-style";
import { bankChapter } from "@/lib/papers/bank";
import { bankCounts } from "@/lib/papers/from-bank";
import { guessNumber } from "@/lib/papers/guess";
import { loadGuessPapers } from "@/lib/papers/guess-server";
import { getActiveStudent, isLearnerAccount, listAccessibleStudents } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";

// Papers on books outside the question bank are written by AI in this request (usually under a minute).
export const maxDuration = 300;

export default function PapersPage({ searchParams }: PageProps<"/papers">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading…</p>}>
      <Papers searchParams={searchParams} />
    </Suspense>
  );
}

async function Papers({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await io(); // sign-in checks and the paper clock depend on the current time
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const params = await searchParams;
  const asked = typeof params.student === "string" ? params.student : null;

  const [active, learner, students, includeDrafts] = await Promise.all([
    getActiveStudent(supabase),
    isLearnerAccount(supabase),
    listAccessibleStudents(supabase),
    previewIncludesDrafts(supabase),
  ]);
  // A parent can set a paper for any of their children, including one with their own login
  // (who then sits it on their own account): ?student=<id> from the parent view.
  const student = (asked ? students.find((s) => s.id === asked) : null) ?? active;
  if (!student) redirect("/dashboard");
  const forChild = !learner && student.authUserId !== null && student.authUserId !== claims.claims.sub;

  const [curriculum, guessPapers, { data: guessTries }, { data: papers }] = await Promise.all([
    listCurriculum(supabase, { grade: student.gradeLevel, includeDrafts }),
    loadGuessPapers(supabase, student.gradeLevel),
    supabase
      .from("board_style_papers")
      .select("id, started_at, submitted_at, score, total_marks, bank:paper->bank")
      .eq("student_id", student.id)
      .like("paper->bank->>0", "guess-%")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("board_style_papers")
      .select("id, title, total_marks, duration_minutes, created_at, started_at, submitted_at, score, marked_at, set_by")
      .eq("student_id", student.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);
  const subjects = curriculum
    .filter((v) => isMathsSubject(v.subject) || isScienceSubject(v.subject))
    .map((v) => ({
      id: v.id,
      name: v.subject,
      style: isMathsSubject(v.subject) ? ("maths" as const) : ("science" as const),
      textbook: v.textbook,
      grade: v.grade,
      chapters: v.chapters.map((c) => {
        const saved = bankChapter(v.grade, isMathsSubject(v.subject) ? "maths" : "science", c.title);
        return { id: c.id, number: c.chapter_number, title: c.title, bank: saved ? bankCounts(saved.bank) : null };
      }),
    }));

  const science = subjects.find((s) => s.style === "science");
  // The newest try at each guess paper: open to go on with, or its marks.
  const guessRows = guessPapers.map((g) => {
    const tries = (guessTries ?? []).filter((t) => guessNumber(t.bank) === g.number);
    const last = tries[0];
    const open = last && !last.submitted_at ? { id: last.id, started: last.started_at !== null } : null;
    const done = tries.find((t) => t.submitted_at);
    return {
      number: g.number,
      title: g.title,
      questions: g.questions.length,
      open,
      done: done ? { id: done.id, score: done.score === null ? null : `${formatMarks(Number(done.score))} / ${done.total_marks}` } : null,
    };
  });

  return (
    <>
      <AppHeader studentId={active?.id} studentName={active?.displayName} showParent={!learner} tab={active && !forChild ? "practise" : undefined} />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Class {student.gradeLevel} · {subjects.length > 0 ? [...new Set(subjects.map((s) => (s.style === "maths" ? "Maths" : "Science")))].join(" and ") : "Maths and Science"}
          </p>
          <h1 className="text-2xl font-bold leading-snug">Board-style papers</h1>
          <p className="text-slate-600">
            A new paper every time, set the way CBSE sets the board exam: the board&apos;s sections, internal choices, case studies, and
            marking by value points.
            {forChild ? ` This paper will be for ${student.displayName} to sit on their own login.` : ""}
          </p>
        </div>

        {science && guessRows.length > 0 && (
          <GuessPapersCard studentId={student.id} subjectId={science.id} forChild={forChild} papers={guessRows} />
        )}

        {subjects.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-700">
            The Class {student.gradeLevel} Maths and Science books aren&apos;t in SmartTutor yet. Board-style papers will appear here when they
            are.
          </p>
        ) : (
          <PaperMaker studentId={student.id} subjects={subjects} />
        )}

        {(papers ?? []).length > 0 && (
          <section className="flex flex-col gap-2" aria-labelledby="papers-heading">
            <h2 id="papers-heading" className="font-semibold">
              {forChild ? `${student.displayName}'s papers` : "Your papers"}
            </h2>
            <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {(papers ?? []).map((p) => {
                const setByOther = p.set_by !== null && p.set_by !== student.authUserId && learner;
                const status = p.submitted_at
                  ? p.score === null
                    ? "Handed in, not marked yet"
                    : `${formatMarks(Number(p.score))} / ${p.total_marks} (${percent(Number(p.score), p.total_marks)}%)`
                  : p.started_at
                    ? "Started"
                    : `Not started · ${p.duration_minutes} min`;
                return (
                  <li key={p.id} className="border-t border-slate-100 first:border-t-0">
                    <Link href={`/papers/${p.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{p.title}</span>
                        <span className="block text-xs text-slate-500">
                          {new Date(p.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          {setByOther ? " · set by your parent" : ""}
                        </span>
                      </span>
                      <span className={`shrink-0 text-sm ${p.submitted_at ? "font-semibold" : "text-slate-600"}`}>{status}</span>
                      <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-slate-400" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
