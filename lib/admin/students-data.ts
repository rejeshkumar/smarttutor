import "server-only";
import type { ServerSupabase } from "@/lib/supabase/server";
import type { StudentActivity } from "./students";

/** Every learner, with what the Students page shows. The database lets only admins call it. */
export async function listStudentActivity(supabase: ServerSupabase): Promise<StudentActivity[]> {
  const { data, error } = await supabase.rpc("admin_student_activity");
  if (error) throw error;
  return data as StudentActivity[];
}

export type NudgeRecord = {
  id: string;
  created_at: string;
  reason: string;
  message: string;
  email_parent: boolean;
  in_app: boolean;
  email_status: string;
};
