"use server";
import { z } from "zod";
import { markExamAttempt, type MarkResult } from "@/lib/exam/mark";
import { createServerSupabase } from "@/lib/supabase/server";

/** Mark a handed-in chapter test's written answers with AI (the learner, a parent or a teacher). */
export async function markExam(attemptId: string): Promise<MarkResult> {
  const id = z.uuid().safeParse(attemptId);
  if (!id.success) return { ok: false, error: "That test wasn't found." };
  const supabase = await createServerSupabase();
  return markExamAttempt(supabase, id.data);
}
