import "server-only";
import { headers } from "next/headers";
import type { ServerSupabase } from "@/lib/supabase/server";
import { placeFromHeaders } from "./headers";

/** After a sign-in: note the town or city it came from. Never blocks or fails a sign-in. */
export async function noteSignInPlace(supabase: ServerSupabase, requestHeaders?: Headers) {
  try {
    const place = placeFromHeaders(requestHeaders ?? (await headers()));
    if (!place) return;
    await supabase.rpc("note_sign_in_place", { p_city: place.city, p_region: place.region ?? "", p_country: place.country ?? "" });
  } catch {
    // ignore: counting places must never get in the way of signing in
  }
}
