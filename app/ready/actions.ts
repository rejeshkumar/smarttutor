"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const ExamDate = z.object({
  studentId: z.uuid(),
  subjectId: z.uuid(),
  // Empty: go back to the date sheet's date.
  date: z.union([z.literal(""), z.iso.date()]),
});

export type ExamDateState = { error?: string; saved?: boolean };

/** Sets a learner's exam date for one subject (the learner or a parent). */
export async function saveExamDate(_prev: ExamDateState, form: FormData): Promise<ExamDateState> {
  const parsed = ExamDate.safeParse({
    studentId: form.get("studentId"),
    subjectId: form.get("subjectId"),
    date: form.get("reset") ? "" : form.get("date"),
  });
  if (!parsed.success) return { error: "Pick a date." };
  const supabase = await createServerSupabase();
  const { error } = await supabase.rpc("set_exam_date", {
    p_student_id: parsed.data.studentId,
    p_curriculum_version_id: parsed.data.subjectId,
    // The generated type says string; the function clears the date on null.
    p_exam_date: (parsed.data.date || null) as string,
  });
  if (error) {
    console.error("set_exam_date failed", error.message);
    return { error: "That date couldn't be saved. Try again." };
  }
  revalidatePath("/ready");
  revalidatePath("/dashboard");
  revalidatePath("/parent");
  return { saved: true };
}
