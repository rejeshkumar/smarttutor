import { emailConfigured } from "@/lib/email/resend";
import { sendWeeklySummary, siteUrl } from "@/lib/email/weekly-send";
import { createAdminSupabase } from "@/lib/supabase/admin";

export const maxDuration = 300;

/**
 * Weekly parent summary, run by Vercel Cron (see vercel.json). Vercel sends
 * `Authorization: Bearer $CRON_SECRET`. Only families that gave consent and kept
 * weekly emails on get one.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const admin = createAdminSupabase();
  if (!admin || !emailConfigured()) {
    return Response.json({ error: "SUPABASE_SECRET_KEY, RESEND_API_KEY and EMAIL_FROM must be set" }, { status: 503 });
  }

  const { data: families, error } = await admin
    .from("families")
    .select("id, owner_user_id")
    .eq("consent_status", "granted")
    .eq("weekly_email", true);
  if (error) {
    // Don't echo the database error: a failed request can quote its headers, including the secret key.
    console.error("weekly summary: families failed to load", error);
    return Response.json({ error: "Couldn't load families. See the server logs." }, { status: 500 });
  }

  const now = new Date();
  const site = siteUrl(new URL(req.url).origin);
  const result = { sent: 0, skipped: 0, failed: 0 };
  for (const family of families) {
    try {
      const r = await sendWeeklySummary(admin, family, site, now);
      if (r.ok) result.sent++;
      else if ("skipped" in r) result.skipped++;
      else {
        result.failed++;
        console.error("weekly summary failed", family.id, r.error);
      }
    } catch (e) {
      result.failed++;
      console.error("weekly summary failed", family.id, e);
    }
    await new Promise((r) => setTimeout(r, 600)); // stay under Resend's 2 requests per second
  }
  return Response.json(result);
}
