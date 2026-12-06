import "server-only";
import { cookies } from "next/headers";
import type { ServerSupabase } from "@/lib/supabase/server";

export const ACTIVE_STUDENT_COOKIE = "st_active_student";

export type StudentSummary = { id: string; displayName: string; gradeLevel: string; hasOwnLogin: boolean };

/** Students the signed-in user may see (RLS decides: self, linked guardian, assigned teacher). */
export async function listAccessibleStudents(supabase: ServerSupabase): Promise<StudentSummary[]> {
  const { data, error } = await supabase
    .from("students")
    .select("id, display_name, grade_level, auth_user_id")
    .order("created_at");
  if (error) throw error;
  return data.map((s) => ({
    id: s.id,
    displayName: s.display_name,
    gradeLevel: s.grade_level,
    hasOwnLogin: s.auth_user_id !== null,
  }));
}

/**
 * The learner currently selected on this device. The cookie is only a preference:
 * it is honoured only if RLS still lets this user see that student.
 */
export async function getActiveStudent(supabase: ServerSupabase): Promise<StudentSummary | null> {
  const students = await listAccessibleStudents(supabase);
  const preferred = (await cookies()).get(ACTIVE_STUDENT_COOKIE)?.value;
  return students.find((s) => s.id === preferred) ?? students[0] ?? null;
}
