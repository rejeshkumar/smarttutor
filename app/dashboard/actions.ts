"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { cleanPlace } from "@/lib/places/headers";
import { ACTIVE_STUDENT_COOKIE } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";
import { StudentInput } from "@/lib/validation/progress";

export type AddStudentState = { error?: string; ok?: boolean };

export async function addStudent(_prev: AddStudentState, form: FormData): Promise<AddStudentState> {
  const parsed = StudentInput.safeParse({
    displayName: form.get("displayName"),
    gradeLevel: form.get("gradeLevel"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the details." };
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("create_student", {
    p_display_name: parsed.data.displayName,
    p_grade_level: parsed.data.gradeLevel,
  });
  if (error) return { error: "Could not add the student." };
  const school = cleanPlace(form.get("school"), 120);
  if (school) await supabase.rpc("set_family_places", { p_schools: [{ student_id: data, school }] });
  (await cookies()).set(ACTIVE_STUDENT_COOKIE, data, { httpOnly: true, sameSite: "lax", path: "/" });
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function selectStudent(form: FormData) {
  const id = z.uuid().safeParse(form.get("studentId"));
  if (!id.success) return;
  // Only a preference: getActiveStudent() re-checks access through RLS on every read.
  (await cookies()).set(ACTIVE_STUDENT_COOKIE, id.data, { httpOnly: true, sameSite: "lax", path: "/" });
  revalidatePath("/dashboard");
}
