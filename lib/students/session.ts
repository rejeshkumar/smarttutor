import "server-only";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { getActiveStudent, isLearnerAccount } from "./active";

/** What every learner tab needs: who is signed in and who is learning. Home handles the rest. */
export async function requireLearner() {
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");
  const [active, admin, learner] = await Promise.all([getActiveStudent(supabase), isAdmin(supabase), isLearnerAccount(supabase)]);
  if (!active) redirect("/dashboard");
  return { supabase, userId, active, admin, learner };
}
