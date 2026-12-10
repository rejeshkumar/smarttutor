import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ExamPaper, type PastAttempt } from "@/components/exam/ExamPaper";
import { AppHeader } from "@/components/layout/AppHeader";
import { previewIncludesDrafts } from "@/lib/curriculum/preview";
import { getActiveStudent, isLearnerAccount } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";

// Handing in marks the written answers with AI in the same request.
export const maxDuration = 120;

export default function ExamPage({ params }: PageProps<"/exam/[chapterSlug]">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading the test…</p>}>
      <Exam params={params} />
    </Suspense>
  );
}

async function Exam({ params }: { params: Promise<{ chapterSlug: string }> }) {
  const { chapterSlug } = await params;
  const supabase = await createServerSupabase();
  const [active, learner, includeDrafts] = await Promise.all([
    getActiveStudent(supabase),
    isLearnerAccount(supabase),
    previewIncludesDrafts(supabase),
  ]);
  if (!active) redirect("/dashboard");

  // An admin previewing drafts can also open tests of subjects that are not published yet.
  const query = supabase
    .from("chapters")
    .select("id, slug, title, chapter_number, curriculum_versions!inner(status, subject)")
    .eq("slug", chapterSlug);
  const { data: chapter } = await (
    includeDrafts
      ? query.neq("curriculum_versions.status", "retired")
      : query.eq("curriculum_versions.status", "published")
  )
    .limit(1)
    .maybeSingle();
  if (!chapter) notFound();

  const [{ data: info }, { data: attempts }] = await Promise.all([
    supabase.rpc("chapter_exam_info", { p_chapter_id: chapter.id }),
    supabase
      .from("exam_attempts")
      .select("id, started_at, submitted_at, duration_minutes, total_marks, score, marked_at")
      .eq("student_id", active.id)
      .eq("chapter_id", chapter.id)
      .order("started_at", { ascending: false })
      .limit(10),
  ]);
  const counts = (info ?? { mcq: 0, written: {} }) as {
    mcq: number;
    written: Record<string, number>;
  };

  const past: PastAttempt[] = (attempts ?? [])
    .filter((a) => a.submitted_at)
    .map((a) => ({
      id: a.id,
      submittedAt: a.submitted_at!,
      score: a.score === null ? null : Number(a.score),
      total: a.total_marks,
    }));
  await io(); // whether an unfinished paper is still open depends on the time
  const now = new Date().getTime();
  const open = (attempts ?? []).find(
    (a) => !a.submitted_at && Date.parse(a.started_at) + (a.duration_minutes + 30) * 60_000 > now,
  );

  return (
    <>
      <AppHeader studentName={active.displayName} showParent={!learner} />
      <ExamPaper
        studentId={active.id}
        chapter={{
          id: chapter.id,
          slug: chapter.slug,
          title: chapter.title,
          number: chapter.chapter_number,
        }}
        counts={{
          1: counts.mcq ?? 0,
          2: counts.written?.["2"] ?? 0,
          3: counts.written?.["3"] ?? 0,
          4: counts.written?.["4"] ?? 0,
        }}
        past={past}
        hasOpenPaper={Boolean(open)}
      />
    </>
  );
}
