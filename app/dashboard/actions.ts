"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { featureRule, mayUse } from "@/lib/billing/access";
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
  // More than one child is paid-only when the owner switches it on (/admin/plans).
  const rule = await featureRule(supabase, "extra_children");
  if (rule.mode === "paid") {
    const { data: claims } = await supabase.auth.getClaims();
    const { data: family } = await supabase
      .from("families")
      .select("id, plan")
      .eq("owner_user_id", claims?.claims?.sub ?? "")
      .maybeSingle();
    if (family && family.plan !== "paid") {
      const { count } = await supabase.from("students").select("id", { count: "exact", head: true }).eq("family_id", family.id);
      if (!mayUse(rule, false, count ?? 0)) {
        return { error: "Adding another child is part of the SmartTutor plan. See the Pricing page to switch it on." };
      }
    }
  }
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
