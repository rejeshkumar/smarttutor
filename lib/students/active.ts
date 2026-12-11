import "server-only";
import { cookies } from "next/headers";
import { buddyStyleFrom, type BuddyStyle } from "@/lib/buddy/style";
import type { ServerSupabase } from "@/lib/supabase/server";

export const ACTIVE_STUDENT_COOKIE = "st_active_student";

export type StudentSummary = {
  id: string;
  displayName: string;
  gradeLevel: string;
  hasOwnLogin: boolean;
  /** The auth user of the child's own login, when they have one. */
  authUserId: string | null;
  /** How Tara, the study buddy, talks to this learner. */
  buddyStyle: BuddyStyle;
};

/** Students the signed-in user may see (RLS decides: self, linked guardian, assigned teacher). */
export async function listAccessibleStudents(supabase: ServerSupabase): Promise<StudentSummary[]> {
  const { data, error } = await supabase
    .from("students")
    .select("id, display_name, grade_level, auth_user_id, learning_preferences")
    .order("created_at");
  if (error) throw error;
  return data.map((s) => ({
    id: s.id,
    displayName: s.display_name,
    gradeLevel: s.grade_level,
    hasOwnLogin: s.auth_user_id !== null,
    authUserId: s.auth_user_id,
    buddyStyle: buddyStyleFrom(s.learning_preferences),
  }));
}

/**
 * Who this user can learn as: themselves if they are a child with their own login, or a child
 * of theirs who has no login. A parent cannot learn as a child who has their own login.
 */
export function learnableStudents(students: StudentSummary[], userId: string | undefined) {
  return students.filter((s) => s.authUserId === null || s.authUserId === userId);
}

/** True when the signed-in account is a child's own login. */
export async function isLearnerAccount(supabase: ServerSupabase): Promise<boolean> {
  const { data } = await supabase.rpc("current_app_role");
  return data === "student";
}

/**
 * The learner currently selected on this device. The cookie is only a preference:
 * it is honoured only if this user may still learn as that student.
 */
export async function getActiveStudent(supabase: ServerSupabase): Promise<StudentSummary | null> {
  const [students, { data: claims }] = await Promise.all([listAccessibleStudents(supabase), supabase.auth.getClaims()]);
  const learnable = learnableStudents(students, claims?.claims?.sub);
  const preferred = (await cookies()).get(ACTIVE_STUDENT_COOKIE)?.value;
  return learnable.find((s) => s.id === preferred) ?? learnable[0] ?? null;
}
