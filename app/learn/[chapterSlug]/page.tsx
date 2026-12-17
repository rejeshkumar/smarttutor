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

export default function LearnPage({ params, searchParams }: PageProps<"/learn/[chapterSlug]">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-5xl px-6 py-10 text-slate-500">Loading lesson…</p>}>
      <Learn params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Learn({
  params,
  searchParams,
}: {
  params: Promise<{ chapterSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { chapterSlug } = await params;
  // ?section=6.2 (from a summary sheet panel) opens that section's first page.
  const { section: sectionParam } = await searchParams;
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

  let summaryQuery = supabase
    .from("chapter_summaries")
    .select("chapter_id", { count: "exact", head: true })
    .eq("chapter_id", chapter.id);
  summaryQuery = includeDrafts ? summaryQuery.neq("content_status", "retired") : summaryQuery.eq("content_status", "published");
  const [{ data: progress }, { data: quiz }, { data: exam }, { data: board }, { count: summaryCount }] = await Promise.all([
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
    summaryQuery,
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
  const askedSection = typeof sectionParam === "string" ? chapter.sections.find((s) => s.code === sectionParam) : undefined;
  const resumePageId = askedSection?.pages[0]?.id ?? pickResumePage(flattenPages(chapter), progressRefs);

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
        hasSummary={(summaryCount ?? 0) > 0}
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
