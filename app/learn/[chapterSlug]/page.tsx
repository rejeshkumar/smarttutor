import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { flattenPages, getChapterBySlug } from "@/lib/curriculum/repository";
import { parseMarkingPoints } from "@/lib/exam/paper";
import { pickResumePage } from "@/lib/progress/resume";
import { previewIncludesDrafts } from "@/lib/curriculum/preview";
import { featureRule, studentOnPaidPlan } from "@/lib/billing/access";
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
  const [active, learner, includeDrafts] = await Promise.all([
    getActiveStudent(supabase),
    isLearnerAccount(supabase),
    previewIncludesDrafts(supabase),
  ]);
  if (!active) redirect("/dashboard");

  const chapter = await getChapterBySlug(supabase, chapterSlug, {
    includeDrafts,
  });
  if (!chapter) notFound();

  const [{ data: progress }, { data: quiz }, { data: exam }, { data: board }] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select("lesson_page_id, section_id, completion_status, last_seen_at")
      .eq("student_id", active.id)
      .eq("chapter_id", chapter.id),
    supabase.rpc("chapter_quiz_status", {
      p_student_id: active.id,
      p_chapter_id: chapter.id,
    }),
    supabase.rpc("chapter_exam_info", { p_chapter_id: chapter.id }),
    supabase.rpc("chapter_board_questions", { p_chapter_id: chapter.id }),
  ]);
  // Past board model answers are paid-only when the owner switches it on (/admin/plans).
  const boardRule = await featureRule(supabase, "board_questions");
  const boardLocked = boardRule.mode === "paid" && !(await studentOnPaidPlan(supabase, active.id));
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
      <AppHeader studentId={active.id} studentName={active.displayName} showParent={!learner} wide />
      <LessonPlayer
        chapter={chapter}
        studentId={active.id}
        buddyStyle={active.buddyStyle}
        initialPageId={resumePageId}
        completedPageIds={progressRefs.filter((p) => p.completionStatus === "completed").map((p) => p.lessonPageId)}
        quizStatus={(quiz ?? []).map((q) => ({
          sectionId: q.section_id,
          questionCount: q.question_count,
          passed: q.passed,
        }))}
        hasExam={hasExam}
        boardQuestions={(board ?? []).map((q) => ({
          id: q.id,
          sectionId: q.section_id,
          year: q.year,
          exam: q.exam,
          setCode: q.set_code,
          questionNumber: q.question_number,
          marks: Number(q.marks),
          kind: q.kind,
          prompt: q.prompt,
          options: Array.isArray(q.options) ? q.options.filter((o): o is string => typeof o === "string") : [],
          answer: boardLocked ? null : q.answer,
          markingPoints: boardLocked ? [] : parseMarkingPoints(q.marking_points),
          hasFigure: q.has_figure,
        }))}
        boardAnswersLocked={boardLocked}
        startedSectionIds={[...new Set((progress ?? []).map((p) => p.section_id))]}
      />
    </>
  );
}
