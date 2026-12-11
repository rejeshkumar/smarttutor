import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { lookFrom, type Look } from "./catalogue";

/** The learner's avatar and theme. Defaults when nothing is saved or the database can't say. */
export async function loadLook(client: SupabaseClient<Database>, studentId: string): Promise<Look> {
  const { data, error } = await client
    .from("student_motivation")
    .select("avatar, theme")
    .eq("student_id", studentId)
    .maybeSingle();
  if (error) console.error("loading the learner's look failed", error.message);
  return lookFrom(data);
}
