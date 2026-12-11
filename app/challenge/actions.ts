"use server";
import { z } from "zod";
import { parseChallenge, type ChallengeView } from "@/lib/motivation/challenge";
import { loadMotivation } from "@/lib/motivation/load";
import type { Motivation } from "@/lib/motivation/summary";
import { createServerSupabase } from "@/lib/supabase/server";

export type ChallengeResult =
  | { ok: true; view: ChallengeView; motivation: Motivation | null }
  | { ok: false; error: string };

const Id = z.uuid();

/** Opens today's challenge (starting the 60-second clock the first time). */
export async function startChallenge(studentId: string): Promise<ChallengeResult> {
  const id = Id.safeParse(studentId);
  if (!id.success) return { ok: false, error: "That learner wasn't found." };
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("start_daily_challenge", { p_student_id: id.data });
  if (error) return { ok: false, error: "Couldn't open today's challenge. Try again." };
  const view = parseChallenge(data);
  if (!view) return { ok: false, error: "There's no challenge for your class today yet." };
  return { ok: true, view, motivation: null };
}

/** Answers today's challenge; a null option means the clock ran out. */
export async function answerChallenge(studentId: string, option: number | null): Promise<ChallengeResult> {
  const input = z.object({ id: Id, option: z.number().int().min(0).max(9).nullable() }).safeParse({ id: studentId, option });
  if (!input.success) return { ok: false, error: "That answer wasn't understood." };
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("answer_daily_challenge", {
    p_student_id: input.data.id,
    // The generated type says number, but the function takes null for "time ran out".
    p_option: input.data.option as number,
  });
  if (error) return { ok: false, error: "Couldn't save your answer. Try again." };
  const view = parseChallenge(data);
  if (!view) return { ok: false, error: "Couldn't save your answer. Try again." };
  return { ok: true, view, motivation: await loadMotivation(supabase, input.data.id) };
}
