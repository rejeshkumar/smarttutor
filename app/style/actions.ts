"use server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const Key = z.string().regex(/^[a-z_]{1,20}$/);
const Input = z.object({ studentId: z.uuid(), avatar: Key.nullable(), theme: Key });

export type SaveLookResult = { ok: true } | { ok: false; error: string };

/** Saves the learner's avatar and colour theme. The database refuses one above their level. */
export async function saveLook(studentId: string, avatar: string | null, theme: string): Promise<SaveLookResult> {
  const input = Input.safeParse({ studentId, avatar, theme });
  if (!input.success) return { ok: false, error: "That choice wasn't understood." };
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("set_student_look", {
    p_student_id: input.data.studentId,
    // The generated type says string, but the function takes null for "my initial".
    p_avatar: input.data.avatar as string,
    p_theme: input.data.theme,
  });
  if (error) return { ok: false, error: "Couldn't save that. Check your connection and try again." };
  const r = (data ?? {}) as { ok?: boolean; error?: string; level?: number };
  if (r.ok) return { ok: true };
  if (r.error === "locked") return { ok: false, error: `That opens at level ${r.level}. Keep learning to get there!` };
  return { ok: false, error: "Couldn't save that. Try again." };
}
