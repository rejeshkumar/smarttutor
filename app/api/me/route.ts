import { withErrors } from "@/lib/api/errors";
import { requireUserId } from "@/lib/auth/requireUser";
import { listAccessibleStudents } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";

export const GET = withErrors(async () => {
  const supabase = await createServerSupabase();
  const userId = await requireUserId(supabase);
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, display_name, role, locale")
    .eq("id", userId)
    .single();
  if (error) throw error;
  const students = await listAccessibleStudents(supabase);
  return Response.json({
    profile: { id: profile.id, displayName: profile.display_name, role: profile.role, locale: profile.locale },
    students,
    entitlements: { lessons: true, quiz: false, tutor: false, narration: false },
  });
});
