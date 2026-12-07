import { withErrors } from "@/lib/api/errors";
import { requireUserId } from "@/lib/auth/requireUser";
import { createServerSupabase } from "@/lib/supabase/server";
import { LearningTimeInput } from "@/lib/validation/progress";

/**
 * Add active learning time to a page the learner has opened. The database function
 * checks who may write this learner's progress and caps each call at 120 seconds.
 */
export const POST = withErrors(async (req: Request) => {
  const supabase = await createServerSupabase();
  await requireUserId(supabase);
  const input = LearningTimeInput.parse(await req.json());

  const { data, error } = await supabase.rpc("add_learning_time", {
    p_student_id: input.studentId,
    p_lesson_page_id: input.lessonPageId,
    p_seconds: input.seconds,
  });
  if (error) throw error;
  return Response.json({ recorded: data === true });
});
