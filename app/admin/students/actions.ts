"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { isFullAdmin } from "@/lib/admin/auth";
import { studentStatus } from "@/lib/admin/students";
import { listStudentActivity } from "@/lib/admin/students-data";
import { renderNudgeEmail } from "@/lib/email/nudge";
import { emailConfigured, sendEmail } from "@/lib/email/resend";
import { unsubscribeUrl } from "@/lib/email/unsubscribe";
import { siteUrl } from "@/lib/email/weekly-send";
import { createAdminSupabase, type AdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

export type NudgeState = { ok?: boolean; error?: string; message?: string };

const NudgeInput = z.object({
  studentId: z.uuid(),
  message: z.string().trim().min(1, "Write a short message.").max(600, "Keep the message under 600 characters."),
  emailParent: z.boolean(),
  inApp: z.boolean(),
});

const REFUSALS: Record<string, string> = {
  no_consent: "This family hasn't given parent consent yet, so they can't be nudged.",
  email_off: "This parent turned off reminder emails. Send an in-app note instead.",
  too_soon: "This student was nudged in the last 3 days. Give them a little time.",
};

export async function sendNudge(_prev: NudgeState, form: FormData): Promise<NudgeState> {
  const parsed = NudgeInput.safeParse({
    studentId: form.get("studentId"),
    message: form.get("message"),
    emailParent: form.get("emailParent") === "on",
    inApp: form.get("inApp") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  const input = parsed.data;
  if (!input.emailParent && !input.inApp) return { error: "Choose an email to the parent, an in-app note, or both." };

  const supabase = await createServerSupabase();
  if (!(await isFullAdmin(supabase))) return { error: "Only admins can send nudges." };

  const activity = (await listStudentActivity(supabase)).find((a) => a.student_id === input.studentId);
  if (!activity) return { error: "That student wasn't found." };
  const reason = studentStatus(activity, new Date()).need?.label ?? "Check-in from the admin";

  // An email needs the server secret key and Resend. Check before recording anything.
  const admin = input.emailParent ? createAdminSupabase() : null;
  if (input.emailParent && (!admin || !emailConfigured())) {
    return { error: "Email isn't set up on this site yet (secret key or Resend). Send an in-app note instead." };
  }

  const { data: nudgeId, error } = await supabase.rpc("record_student_nudge", {
    p_student_id: input.studentId,
    p_reason: reason,
    p_message: input.message,
    p_email_parent: input.emailParent,
    p_in_app: input.inApp,
  });
  if (error) return { error: REFUSALS[error.hint ?? ""] ?? "Couldn't send the nudge. Try again." };

  let emailNote = "";
  if (input.emailParent && admin) {
    const sent = await emailParent(admin, input.studentId, activity.display_name, input.message);
    await admin.from("student_nudges").update({ email_status: sent.ok ? "sent" : "failed" }).eq("id", nudgeId);
    if (!sent.ok) {
      emailNote = input.inApp
        ? " The in-app note is saved, but the email to the parent didn't go through."
        : "";
      if (!input.inApp) return { error: `The email to the parent didn't go through (${sent.error}). Try again later.` };
    }
  }

  revalidatePath("/admin/students");
  revalidatePath(`/admin/students/${input.studentId}`);
  const parts = [input.emailParent && !emailNote ? "emailed the parent" : null, input.inApp ? "added a note to the app" : null]
    .filter(Boolean)
    .join(" and ");
  return { ok: true, message: `Nudge sent: ${parts}.${emailNote}` };
}

async function emailParent(
  admin: AdminSupabase,
  studentId: string,
  childName: string,
  message: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data: student } = await admin.from("students").select("family_id").eq("id", studentId).maybeSingle();
  if (!student) return { ok: false, error: "no family" };
  const { data: family } = await admin.from("families").select("id, owner_user_id").eq("id", student.family_id).maybeSingle();
  if (!family) return { ok: false, error: "no family" };
  const [{ data: owner }, { data: profile }] = await Promise.all([
    admin.auth.admin.getUserById(family.owner_user_id),
    admin.from("profiles").select("display_name").eq("id", family.owner_user_id).maybeSingle(),
  ]);
  const to = owner?.user?.email;
  // Child logins use made-up addresses; the parent account must have a real one.
  if (!to || to.endsWith(".invalid")) return { ok: false, error: "no parent email address" };
  const host = (await headers()).get("host");
  const site = siteUrl(host ? `${host.startsWith("localhost") ? "http" : "https"}://${host}` : "http://localhost:3000");
  const unsubscribe = unsubscribeUrl(site, family.id, "nudges");
  const email = renderNudgeEmail({
    parentName: profile?.display_name ?? "there",
    childName,
    message,
    siteUrl: site,
    unsubscribeUrl: unsubscribe,
  });
  const result = await sendEmail({
    to,
    ...email,
    headers: { "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  });
  return result.ok ? result : { ok: false, error: result.error };
}
