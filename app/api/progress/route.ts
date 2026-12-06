import { ApiError, withErrors } from "@/lib/api/errors";
import { requireUserId } from "@/lib/auth/requireUser";
import { createServerSupabase } from "@/lib/supabase/server";
import { ProgressInput } from "@/lib/validation/progress";

/**
 * Upsert progress for one lesson page. Idempotent.
 * The chapter and section are derived from the page on the server; the student
 * relationship is enforced by RLS (can_write_progress), never by trusting the client.
 */
export const PUT = withErrors(async (req: Request) => {
  const supabase = await createServerSupabase();
  await requireUserId(supabase);
  const input = ProgressInput.parse(await req.json());

  const { data: page, error: pageError } = await supabase
    .from("lesson_pages")
    .select("id, section_id, sections!inner(chapter_id)")
    .eq("id", input.lessonPageId)
    .maybeSingle();
  if (pageError) throw pageError;
  if (!page) throw new ApiError("not_found", "Lesson page not found.");

  const { data, error } = await supabase
    .from("lesson_progress")
    .upsert(
      {
        student_id: input.studentId,
        lesson_page_id: page.id,
        section_id: page.section_id,
        chapter_id: page.sections.chapter_id,
        completion_status: input.completionStatus,
        last_position: input.lastPosition,
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: "student_id,lesson_page_id" },
    )
    .select("lesson_page_id, completion_status, last_seen_at")
    .single();

  if (error) {
    // 42501 = RLS refused: respond 404 so we never reveal whether the student exists.
    if (error.code === "42501") throw new ApiError("not_found", "Student not found.");
    throw error;
  }

  return Response.json({
    progress: {
      lessonPageId: data.lesson_page_id,
      completionStatus: data.completion_status,
      lastSeenAt: data.last_seen_at,
    },
  });
});
