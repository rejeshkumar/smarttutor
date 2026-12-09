import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { flattenPages, getChapterBySlug } from "@/lib/curriculum/repository";
import { pickResumePage } from "@/lib/progress/resume";
import { getActiveStudent, isLearnerAccount } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";

export default function LearnPage({ params }: PageProps<"/learn/[chapterSlug]">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-5xl px-6 py-10 text-slate-500">Loading lesson…</p>}>
      <Learn params={params} />
    </Suspense>
  );
}

async function Learn({ params }: { params: Promise<{ chapterSlug: string }> }) {
  const { chapterSlug } = await params;
  const supabase = await createServerSupabase();
  const [active, learner] = await Promise.all([getActiveStudent(supabase), isLearnerAccount(supabase)]);
  if (!active) redirect("/dashboard");

  const chapter = await getChapterBySlug(supabase, chapterSlug);
  if (!chapter) notFound();

  const [{ data: progress }, { data: quiz }, { data: exam }] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select("lesson_page_id, section_id, completion_status, last_seen_at")
      .eq("student_id", active.id)
      .eq("chapter_id", chapter.id),
    supabase.rpc("chapter_quiz_status", { p_student_id: active.id, p_chapter_id: chapter.id }),
    supabase.rpc("chapter_exam_info", { p_chapter_id: chapter.id }),
  ]);
  const written = (exam as { written?: Record<string, number> } | null)?.written ?? {};
  const hasExam = Object.values(written).some((n) => n > 0);

  const progressRefs = (progress ?? []).map((p) => ({
    lessonPageId: p.lesson_page_id,
    completionStatus: p.completion_status,
    lastSeenAt: p.last_seen_at,
  }));
  const resumePageId = pickResumePage(flattenPages(chapter), progressRefs);

  return (
    <>
      <AppHeader studentName={active.displayName} showParent={!learner} wide />
      <LessonPlayer
        chapter={chapter}
        studentId={active.id}
        initialPageId={resumePageId}
        completedPageIds={progressRefs.filter((p) => p.completionStatus === "completed").map((p) => p.lessonPageId)}
        quizStatus={(quiz ?? []).map((q) => ({ sectionId: q.section_id, questionCount: q.question_count, passed: q.passed }))}
        hasExam={hasExam}
        startedSectionIds={[...new Set((progress ?? []).map((p) => p.section_id))]}
      />
    </>
  );
}
