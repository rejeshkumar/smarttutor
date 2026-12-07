import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { listChapterTrees, listCurriculum } from "@/lib/curriculum/repository";
import { buildChildReport, type ChildReport, lastSevenDays } from "@/lib/parent/report";
import type { Database } from "@/lib/supabase/database.types";
import type { ServerSupabase } from "@/lib/supabase/server";

/** Everything the Parent view and the weekly email show for one child. */
export async function loadChildReport(
  client: SupabaseClient<Database>,
  child: { id: string; gradeLevel: string },
  now: Date,
): Promise<ChildReport> {
  const supabase = client as unknown as ServerSupabase;
  const weekStart = lastSevenDays(now)[0];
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
