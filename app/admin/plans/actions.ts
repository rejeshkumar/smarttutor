"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isFullAdmin } from "@/lib/admin/auth";
import { FEATURES } from "@/lib/billing/access";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

export type PlanFormState = { ok?: boolean; error?: string };

const FeatureInput = z.object({
  feature: z.enum(FEATURES.map((f) => f.id) as [string, ...string[]]),
  mode: z.enum(["free", "paid"]),
  allowance: z.coerce.number().int().min(0, "Free uses can't be negative.").max(1000),
});

/** Save one feature's rule: free for all, or paid only with some free uses. Admins only (RLS). */
export async function saveFeatureRule(_prev: PlanFormState, form: FormData): Promise<PlanFormState> {
  const parsed = FeatureInput.safeParse({
    feature: form.get("feature"),
    mode: form.get("mode"),
    allowance: form.get("allowance") ?? 0,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the values." };
  const supabase = await createServerSupabase();
  if (!(await isFullAdmin(supabase))) return { error: "Only an admin can change plans." };
  const { data: claims } = await supabase.auth.getClaims();
  const { error } = await supabase
    .from("feature_access")
    .update({
      mode: parsed.data.mode,
      free_allowance: parsed.data.allowance,
      updated_at: new Date().toISOString(),
      updated_by: claims?.claims?.sub ?? null,
    })
    .eq("feature", parsed.data.feature);
  if (error) {
    console.error("save feature rule failed", error);
    return { error: "Couldn't save. Please try again." };
  }
  revalidatePath("/admin/plans");
  return { ok: true };
}

/** Put a family on the paid or the free plan (until payments set it automatically). */
export async function setFamilyPlan(form: FormData): Promise<void> {
  const parsed = z.object({ familyId: z.uuid(), plan: z.enum(["free", "paid"]) }).safeParse({
    familyId: form.get("familyId"),
    plan: form.get("plan"),
  });
  if (!parsed.success) return;
  const supabase = await createServerSupabase();
  if (!(await isFullAdmin(supabase))) return;
  const admin = createAdminSupabase();
  if (!admin) return;
  const { error } = await admin.from("families").update({ plan: parsed.data.plan }).eq("id", parsed.data.familyId);
  if (error) console.error("set family plan failed", error);
  revalidatePath("/admin/plans");
}
