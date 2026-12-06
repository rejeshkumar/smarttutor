import "server-only";
import { ApiError } from "@/lib/api/errors";
import type { ServerSupabase } from "@/lib/supabase/server";

/** Returns the verified user id, or throws a 401 ApiError. */
export async function requireUserId(supabase: ServerSupabase): Promise<string> {
  const { data, error } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (error || !sub) throw new ApiError("unauthenticated", "Please sign in.");
  return sub;
}
