"use server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const Seen = z.object({ studentId: z.uuid(), level: z.number().int().min(1).max(1000) });

/** The learner closed the celebration: don't show this level or these badges again. */
export async function markMotivationSeen(studentId: string, level: number): Promise<void> {
  const parsed = Seen.safeParse({ studentId, level });
  if (!parsed.success) return;
  const supabase = await createServerSupabase();
  await supabase.rpc("mark_motivation_seen", { p_student_id: parsed.data.studentId, p_level: parsed.data.level });
}
