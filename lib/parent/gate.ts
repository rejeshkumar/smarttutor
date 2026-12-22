import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { isLocked, readGate, type GateState } from "./pin";

type Db = Awaited<ReturnType<typeof createServerSupabase>>;

const COOKIE = "st-parent";

export async function gateToken(): Promise<string | null> {
  return (await cookies()).get(COOKIE)?.value ?? null;
}

/** Remembers the unlock until the browser closes; the database ends it sooner when unused. */
export async function rememberUnlock(token: string): Promise<void> {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function forgetUnlock(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function loadGate(supabase: Db): Promise<GateState> {
  const token = await gateToken();
  const { data, error } = await supabase.rpc("parent_gate", token ? { p_token: token } : {});
  // The PIN isn't in this database yet (migration 0031): Parent view works as it did before.
  if (error?.code === "PGRST202") return { available: false, hasPin: false, open: false };
  if (error) throw error;
  return readGate(data);
}

/** Every Parent page and parent-only action calls this first; a locked view asks for the PIN. */
export async function requireParentOpen(supabase: Db, next = "/parent"): Promise<GateState> {
  const gate = await loadGate(supabase);
  if (isLocked(gate)) redirect(`/parent/unlock?next=${encodeURIComponent(next)}`);
  return gate;
}
