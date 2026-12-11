import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { listChapterTrees, listCurriculum } from "@/lib/curriculum/repository";
import type { QuizAttemptRow } from "@/lib/parent/quiz";
import { buildChildReport, type ChildReport, previousWeekStart } from "@/lib/parent/report";
import type { Database } from "@/lib/supabase/database.types";
import type { ServerSupabase } from "@/lib/supabase/server";

/** Everything the Parent view and the weekly email show for one child. */
export async function loadChildReport(
  client: SupabaseClient<Database>,
  child: { id: string; gradeLevel: string },
  now: Date,
): Promise<ChildReport> {
  const supabase = client as unknown as ServerSupabase;
  // Two weeks, so the Parent view can compare with the week before.
  const weekStart = previousWeekStart(now);
  const [curriculum, progress, daily] = await Promise.all([
    listCurriculum(supabase, { grade: child.gradeLevel }),
    supabase
      .from("lesson_progress")
      .select("lesson_page_id, completion_status, last_seen_at, completed_at, active_seconds")
      .eq("student_id", child.id),
    supabase.from("learning_time_daily").select("day, seconds").eq("student_id", child.id).gte("day", weekStart),
  ]);
  if (progress.error) throw progress.error;
  if (daily.error) throw daily.error;

  const trees = await listChapterTrees(
    supabase,
    curriculum.map((v) => v.id),
  );
  const subjects = curriculum.map((v) => ({
    label: `${v.subject} (${v.textbook})`,
    id: v.id,
    name: v.subject,
    chapters: trees.filter((t) => t.versionId === v.id).map((t) => t.chapter),
  }));

  return buildChildReport(
    subjects,
    progress.data.map((p) => ({
      lessonPageId: p.lesson_page_id,
      completionStatus: p.completion_status,
      lastSeenAt: p.last_seen_at,
      completedAt: p.completed_at,
      activeSeconds: p.active_seconds,
    })),
    daily.data,
    now,
  );
}

/**
 * A learner's finished quick checks. Parents read them through Row Level Security; the admin
 * pages pass the secret-key client after checking the admin role. Pass no ids for every learner.
 */
export async function loadQuizAttempts(client: SupabaseClient<Database>, studentIds?: string[]): Promise<QuizAttemptRow[]> {
  let query = client
    .from("quiz_attempts")
    .select("student_id, section_id, chapter_id, score, total, passed, completed_at")
    .not("completed_at", "is", null)
    .order("completed_at", { ascending: false })
    .limit(5000);
  if (studentIds) query = query.in("student_id", studentIds);
  const { data, error } = await query;
  if (error) throw error;
  return data.map((a) => ({
    studentId: a.student_id,
    sectionId: a.section_id,
    chapterId: a.chapter_id,
    score: a.score ?? 0,
    total: a.total,
    passed: Boolean(a.passed),
    completedAt: a.completed_at!,
  }));
}

/** One handed-in chapter test, newest first. */
export type ExamAttemptRow = {
  id: string;
  chapterNumber: number | null;
  chapterTitle: string | null;
  score: number | null;
  total: number;
  submittedAt: string;
};

/**
 * A learner's handed-in chapter tests. Parents read them through Row Level Security; the admin
 * pages pass the secret-key client after checking the admin role.
 */
export async function loadExamAttempts(client: SupabaseClient<Database>, studentIds: string[]): Promise<ExamAttemptRow[]> {
  const { data, error } = await client
    .from("exam_attempts")
    .select("id, score, total_marks, submitted_at, chapters(chapter_number, title)")
    .in("student_id", studentIds)
    .not("submitted_at", "is", null)
    .order("submitted_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return data.map((a) => ({
    id: a.id,
    chapterNumber: a.chapters?.chapter_number ?? null,
    chapterTitle: a.chapters?.title ?? null,
    score: a.score === null ? null : Number(a.score),
    total: a.total_marks,
    submittedAt: a.submitted_at!,
  }));
}
