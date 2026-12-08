import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/env";
import type { Database } from "./database.types";

/**
 * Supabase client with the server secret key. It bypasses Row Level Security, so use it
 * only after checking permission as the signed-in user, and only on the server.
 * Returns null when SUPABASE_SECRET_KEY is not configured.
 */
export function createAdminSupabase() {
  // Trim: a key pasted with a trailing space or newline makes every request fail before it is sent.
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!secret) return null;
  const { url } = supabaseEnv();
  return createClient<Database>(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type AdminSupabase = NonNullable<ReturnType<typeof createAdminSupabase>>;
