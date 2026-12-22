"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { emailConfigured } from "@/lib/email/resend";
import { sendWeeklySummary, siteUrl } from "@/lib/email/weekly-send";
import { createLoginErrorMessage, LearnerPassword, LearnerUsername, learnerEmail } from "@/lib/learners/login";
import { CONSENT_NOTICE_VERSION } from "@/lib/parent/consent";
import { requireParentOpen } from "@/lib/parent/gate";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: string };

const NO_SERVER_KEY = "Child logins are not switched on yet: the server needs SUPABASE_SECRET_KEY.";

/** The signed-in parent, with Parent view unlocked. */
async function signedIn() {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  await requireParentOpen(supabase);
  return { supabase, userId };
}

// ---------------------------------------------------------------------------
// Consent
// ---------------------------------------------------------------------------
const ConsentInput = z.object({
  signedName: z.string().trim().min(2, "Type your full name").max(80),
  declaredAdultParent: z.literal("on", { error: "Confirm that you are the child's parent or guardian and over 18" }),
  agreed: z.literal("on", { error: "Tick the box to agree to the notice" }),
});

export async function giveConsent(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = ConsentInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { supabase } = await signedIn();
  const { error } = await supabase.rpc("give_family_consent", {
    p_notice_version: CONSENT_NOTICE_VERSION,
    p_signed_name: parsed.data.signedName,
    p_declared_adult_parent: true,
  });
  if (error) return { error: "Could not record your consent. Only the parent account can give it." };
  revalidatePath("/parent", "layout");
  redirect("/parent");
}

export async function withdrawConsent(): Promise<void> {
  const { supabase } = await signedIn();
  const { data: logins, error } = await supabase.rpc("withdraw_family_consent");
  if (error) throw error;
  const admin = createAdminSupabase();
  if (admin) {
    for (const id of logins ?? []) await admin.auth.admin.deleteUser(id);
  }
  revalidatePath("/parent", "layout");
}

// ---------------------------------------------------------------------------
// Child logins
// ---------------------------------------------------------------------------
const CreateLoginInput = z.object({ studentId: z.uuid(), username: LearnerUsername, password: LearnerPassword });

export async function createChildLogin(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = CreateLoginInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { supabase, userId } = await signedIn();
  const { data: allowed } = await supabase.rpc("can_create_learner_login", { p_student_id: parsed.data.studentId });
  if (allowed !== true) return { error: "You can't create a login for this child. Give consent first." };
  const admin = createAdminSupabase();
  if (!admin) return { error: NO_SERVER_KEY };

  const { data: created, error } = await admin.auth.admin.createUser({
    email: learnerEmail(parsed.data.username),
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { display_name: parsed.data.username },
    app_metadata: { learner: true },
  });
  if (error || !created.user) {
    console.error("createChildLogin: createUser failed", { code: error?.code, status: error?.status, message: error?.message });
    return { error: createLoginErrorMessage(error) };
  }
  const { error: linkError } = await admin.rpc("link_learner_login", {
    p_student_id: parsed.data.studentId,
    p_auth_user_id: created.user.id,
    p_username: parsed.data.username,
    p_created_by: userId,
  });
  if (linkError) {
    console.error("createChildLogin: link_learner_login failed", { code: linkError.code, message: linkError.message });
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: `The login was made but couldn't be linked to your child (${linkError.message}). Nothing was saved. Try again.` };
  }
  revalidatePath("/parent", "layout");
  return { ok: `Login created. ${parsed.data.username} can now sign in with this username and password.` };
}

async function childLoginId(studentId: string) {
  const { supabase } = await signedIn();
  const { data: student } = await supabase.from("students").select("auth_user_id").eq("id", studentId).maybeSingle();
  if (!student?.auth_user_id) return null;
  const { data: ok } = await supabase.rpc("is_guardian_of_login", { p_auth_user_id: student.auth_user_id });
  return ok === true ? student.auth_user_id : null;
}

const ResetInput = z.object({ studentId: z.uuid(), password: LearnerPassword });

export async function resetChildPassword(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = ResetInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  const loginId = await childLoginId(parsed.data.studentId);
  if (!loginId) return { error: "You can't change this login." };
  const admin = createAdminSupabase();
  if (!admin) return { error: NO_SERVER_KEY };
  const { error } = await admin.auth.admin.updateUserById(loginId, { password: parsed.data.password });
  if (error) return { error: "Could not change the password." };
  return { ok: "Password changed." };
}

export async function removeChildLogin(form: FormData): Promise<void> {
  const studentId = z.uuid().safeParse(form.get("studentId"));
  if (!studentId.success) return;
  const loginId = await childLoginId(studentId.data);
  const admin = createAdminSupabase();
  if (!loginId || !admin) return;
  await admin.auth.admin.deleteUser(loginId);
  revalidatePath("/parent", "layout");
}

// ---------------------------------------------------------------------------
// Weekly email
// ---------------------------------------------------------------------------
export async function setWeeklyEmail(form: FormData): Promise<void> {
  const { supabase, userId } = await signedIn();
  await supabase
    .from("families")
    .update({ weekly_email: form.get("weeklyEmail") === "on" })
    .eq("owner_user_id", userId);
  revalidatePath("/parent", "layout");
}

export async function sendTestEmail(): Promise<FormState> {
  const { supabase, userId } = await signedIn();
  const { data: family } = await supabase
    .from("families")
    .select("id, owner_user_id, consent_status")
    .eq("owner_user_id", userId)
    .maybeSingle();
  if (!family) return { error: "Only the parent account gets the summary." };
  if (family.consent_status !== "granted") return { error: "Give consent first, then you can get summaries." };
  const admin = createAdminSupabase();
  if (!admin || !emailConfigured()) return { error: "Email isn't set up on the server yet." };
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const result = await sendWeeklySummary(admin, family, siteUrl(origin), new Date());
  if (result.ok) return { ok: "Sent. Check your inbox (and spam folder)." };
  return { error: "skipped" in result ? `Nothing to send: ${result.skipped}.` : "The email could not be sent." };
}
