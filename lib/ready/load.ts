import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { loadChildReport, loadQuizAttempts } from "@/lib/parent/load";
import { indiaDay } from "@/lib/parent/report";
import type { Database } from "@/lib/supabase/database.types";
import { buildPlan, examDateFor, type ExamDate, type RevisionPlan } from "./plan";
import { buildReadiness, overallScore, type ChapterFacts, type SubjectReady, type TestRow } from "./score";

export type Readiness = {
  subjects: SubjectReady[];
  overall: number;
  plan: RevisionPlan;
  dates: Map<string, ExamDate>;
  today: string;
};

/**
 * A learner's board-ready scores and revision plan. Learners and parents read through Row Level
 * Security. Null when the database can't say, so pages still render without it.
 */
export async function loadReadiness(
  client: SupabaseClient<Database>,
  child: { id: string; gradeLevel: string },
  now: Date,
): Promise<Readiness | null> {
  try {
    const [report, quiz, tests, facts, dates] = await Promise.all([
      loadChildReport(client, child, now),
      loadQuizAttempts(client, [child.id]),
      client
        .from("exam_attempts")
        .select("chapter_id, score, total_marks, submitted_at")
        .eq("student_id", child.id)
        .not("submitted_at", "is", null)
        .not("score", "is", null)
        .order("submitted_at", { ascending: false })
        .limit(500),
      client.rpc("board_ready_facts", { p_student_id: child.id }),
      client.from("student_exam_dates").select("curriculum_version_id, exam_date").eq("student_id", child.id),
    ]);
    if (tests.error) throw tests.error;
    if (facts.error) throw facts.error;
    if (dates.error) throw dates.error;

    const testRows: TestRow[] = tests.data.map((t) => ({
      chapterId: t.chapter_id,
      pct: Math.round((100 * Number(t.score)) / t.total_marks),
      submittedAt: t.submitted_at!,
    }));
    const factMap = new Map<string, ChapterFacts>(
      (facts.data ?? []).map((f) => [
        f.chapter_id,
        { quizSections: f.quiz_sections, testReady: f.test_ready, boardMarks: Number(f.board_marks), boardPapers: f.board_papers },
      ]),
    );
    const subjects = buildReadiness(report, quiz, testRows, factMap, now);
    const set = new Map(dates.data.map((d) => [d.curriculum_version_id, d.exam_date]));
    const examDates = new Map(subjects.map((s) => [s.id, examDateFor(child.gradeLevel, s.name, set.get(s.id))]));
    const today = indiaDay(now);
    return { subjects, overall: overallScore(subjects), plan: buildPlan(subjects, examDates, today), dates: examDates, today };
  } catch (error) {
    console.error("board-ready score failed to load", error);
    return null;
  }
}
