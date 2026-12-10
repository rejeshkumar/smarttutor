import "server-only";
import { featureRule } from "@/lib/billing/access";
import { sendEmail } from "@/lib/email/resend";
import { unsubscribeUrl } from "@/lib/email/unsubscribe";
import { renderWeeklyEmail } from "@/lib/email/weekly";
import { loadChildReport } from "@/lib/parent/load";
import { loadMotivation } from "@/lib/motivation/load";
import { starOfWeek } from "@/lib/motivation/summary";
import type { AdminSupabase } from "@/lib/supabase/admin";

export type FamilyRow = { id: string; owner_user_id: string };

/**
 * Builds and sends the weekly summary for one family. Reads with the admin client, so the
 * caller must already know this family should get it (consent granted, emails on, or the
 * parent asked for a test).
 */
export async function sendWeeklySummary(
  admin: AdminSupabase,
  family: FamilyRow,
  siteUrl: string,
  now: Date,
): Promise<{ ok: true } | { ok: false; error: string } | { ok: false; skipped: string }> {
  // The weekly email is a parent extra: paid-only when the owner switches it on (/admin/plans).
  const rule = await featureRule(admin, "parent_extras");
  if (rule.mode === "paid") {
    const { data: plan } = await admin.from("families").select("plan").eq("id", family.id).maybeSingle();
    if (plan?.plan !== "paid") return { ok: false, skipped: "The weekly email is part of the SmartTutor plan." };
  }
  const [{ data: owner, error: ownerError }, { data: profile }, { data: students, error: studentsError }] = await Promise.all([
    admin.auth.admin.getUserById(family.owner_user_id),
    admin.from("profiles").select("display_name").eq("id", family.owner_user_id).maybeSingle(),
    admin.from("students").select("id, display_name, grade_level").eq("family_id", family.id).order("created_at"),
  ]);
  if (ownerError || !owner.user?.email) return { ok: false, skipped: "no email address" };
  if (studentsError) return { ok: false, error: studentsError.message };
  if (!students || students.length === 0) return { ok: false, skipped: "no children" };

  const children = await Promise.all(
    students.map(async (s) => {
      const [report, motivation] = await Promise.all([
        loadChildReport(admin, { id: s.id, gradeLevel: s.grade_level }, now),
        loadMotivation(admin, s.id),
      ]);
      return {
        name: s.display_name,
        grade: s.grade_level,
        report,
        star: motivation ? starOfWeek(motivation, now) : null,
        streak: motivation?.streak ?? 0,
      };
    }),
  );
  const email = renderWeeklyEmail({
    parentName: profile?.display_name ?? "there",
    children,
    siteUrl,
    unsubscribeUrl: unsubscribeUrl(siteUrl, family.id),
    now,
  });
  const unsubscribe = unsubscribeUrl(siteUrl, family.id);
  return sendEmail({
    to: owner.user.email,
    ...email,
    headers: { "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  });
}

/** Public address of the site, for links in emails. */
export function siteUrl(fallbackOrigin: string) {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? fallbackOrigin).replace(/\/$/, "");
}
