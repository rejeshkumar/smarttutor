import "server-only";
import { createAdminSupabase } from "@/lib/supabase/admin";

/**
 * Who hears about an operational alert: the comma-separated addresses in the given environment
 * variable if it is set, otherwise every admin account's email. Never throws.
 */
export async function adminAlertRecipients(envVar: string): Promise<string[]> {
  const fixed = process.env[envVar]?.split(",").map((s) => s.trim()).filter(Boolean);
  if (fixed && fixed.length > 0) return fixed;
  try {
    const admin = createAdminSupabase();
    if (!admin) return [];
    const { data: admins, error } = await admin.from("profiles").select("id").eq("role", "admin");
    if (error || !admins) {
      console.error("alert: read admins failed", error);
      return [];
    }
    const emails = await Promise.all(
      admins.map(async (a) => (await admin.auth.admin.getUserById(a.id)).data.user?.email ?? null),
    );
    return emails.filter((e): e is string => Boolean(e) && !e!.endsWith(".invalid"));
  } catch (e) {
    console.error("alert: find recipients failed", e);
    return [];
  }
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
