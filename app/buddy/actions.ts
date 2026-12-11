"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { BUDDY_STYLES } from "@/lib/buddy/style";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

const Input = z.object({ studentId: z.uuid(), style: z.enum(BUDDY_STYLES) });

/**
 * The learner picks how Tara talks. Children with their own login can't update the students
 * row themselves, so after checking (as the signed-in user) that they may learn as this
 * student, the server merges the choice into learning_preferences with the secret key.
 */
export async function setBuddyStyle(input: z.input<typeof Input>): Promise<{ ok: boolean }> {
  const parsed = Input.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { studentId, style } = parsed.data;

  const supabase = await createServerSupabase();
  const { data: allowed } = await supabase.rpc("can_write_progress", { p_student_id: studentId });
  if (!allowed) return { ok: false };
  const admin = createAdminSupabase();
  if (!admin) return { ok: false };

  const { data: row } = await admin.from("students").select("learning_preferences").eq("id", studentId).maybeSingle();
  const prefs =
    row?.learning_preferences && typeof row.learning_preferences === "object" && !Array.isArray(row.learning_preferences)
      ? row.learning_preferences
      : {};
  const { error } = await admin
    .from("students")
    .update({ learning_preferences: { ...prefs, buddy_style: style } })
    .eq("id", studentId);
  if (error) {
    console.error("buddy style: save failed", error);
    return { ok: false };
  }
  revalidatePath("/dashboard");
  return { ok: true };
}
