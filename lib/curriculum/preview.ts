import "server-only";
import { cookies } from "next/headers";
import { isAdmin } from "@/lib/admin/auth";
import type { ServerSupabase } from "@/lib/supabase/server";
import { PREVIEW_DRAFTS_COOKIE, PREVIEW_GRADE_COOKIE, parsePreview, type AdminPreview } from "./preview-choice";

// The preview cookies are ignored for everyone but admins, so learners always get their own
// class's published subjects.

/** The admin's preview choice, or null when the signed-in user is not an admin. */
export async function getAdminPreview(supabase: ServerSupabase, admin?: boolean): Promise<AdminPreview | null> {
  if (!(admin ?? (await isAdmin(supabase)))) return null;
  const jar = await cookies();
  return parsePreview(jar.get(PREVIEW_GRADE_COOKIE)?.value, jar.get(PREVIEW_DRAFTS_COOKIE)?.value);
}

/**
 * True when an admin chose to include unpublished subjects. The cookie is checked first, so a
 * learner's request never pays for the role lookup.
 */
export async function previewIncludesDrafts(supabase: ServerSupabase): Promise<boolean> {
  if ((await cookies()).get(PREVIEW_DRAFTS_COOKIE)?.value !== "1") return false;
  return isAdmin(supabase);
}
