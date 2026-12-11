import "server-only";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin/auth";
import { CONSENT_NOTICE_VERSION } from "@/lib/parent/consent";
import { listAccessibleStudents } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";

/** What both Parent pages need: the signed-in parent's children and family settings. */
export async function loadParentContext() {
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const [students, links, admin, family] = await Promise.all([
    listAccessibleStudents(supabase),
    supabase.from("student_guardians").select("student_id").eq("guardian_profile_id", userId),
    isAdmin(supabase),
    supabase.from("families").select("consent_status, consent_version, consent_at, weekly_email, plan, city").eq("owner_user_id", userId).maybeSingle(),
  ]);
  if (links.error) throw links.error;
  const mine = new Set(links.data.map((l) => l.student_id));
  const children = students.filter((s) => mine.has(s.id));
  const consent = family.data?.consent_status ?? "pending";
  return {
    supabase,
    admin,
    children,
    family: family.data,
    consent,
    consentCurrent: consent === "granted" && family.data?.consent_version === CONSENT_NOTICE_VERSION,
  };
}
