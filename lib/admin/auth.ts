import "server-only";
import { createServerSupabase, type ServerSupabase } from "@/lib/supabase/server";

/** Roles that may open the admin area. Row Level Security still decides every read and write. */
export const ADMIN_ROLES = ["admin", "curriculum_approver"] as const;

export async function isAdmin(supabase: ServerSupabase): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_role", { roles: [...ADMIN_ROLES] });
  return !error && data === true;
}

/** Supabase client for an admin, or null when the signed-in user is not one. */
export async function adminSupabase(): Promise<ServerSupabase | null> {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return null;
  return (await isAdmin(supabase)) ? supabase : null;
}

/** True only for the "admin" role. Learners' progress is for admins, not curriculum approvers. */
export async function isFullAdmin(supabase: ServerSupabase): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_role", { roles: ["admin"] });
  return !error && data === true;
}
