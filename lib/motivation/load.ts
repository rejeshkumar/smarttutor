import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { parseMotivation, type Motivation } from "./summary";

export type ChallengeStatus = {
  available: boolean;
  started: boolean;
  answered: boolean;
  correct: boolean | null;
  xp: number;
};

/**
 * A learner's XP, streak and badges (handing out any newly earned badge). Null when the
 * database can't say, so pages still render without the motivation cards.
 */
export async function loadMotivation(client: SupabaseClient<Database>, studentId: string): Promise<Motivation | null> {
  const { data, error } = await client.rpc("motivation_summary", { p_student_id: studentId });
  if (error) {
    console.error("motivation_summary failed", error.message);
    return null;
  }
  return parseMotivation(data);
}

export async function loadChallengeStatus(
  client: SupabaseClient<Database>,
  studentId: string,
): Promise<ChallengeStatus | null> {
  const { data, error } = await client.rpc("daily_challenge_status", { p_student_id: studentId });
  if (error || !data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  return {
    available: d.available === true,
    started: d.started === true,
    answered: d.answered === true,
    correct: typeof d.correct === "boolean" ? d.correct : null,
    xp: Number(d.xp) || 0,
  };
}
