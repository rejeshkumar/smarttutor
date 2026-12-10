import "server-only";
import type { AdminSupabase } from "@/lib/supabase/admin";
import type { ServerSupabase } from "@/lib/supabase/server";

/**
 * Paid features (migration 0018). Each can be "free" for everyone or "paid" only, with a number
 * of free uses (a taste) for families on the free plan. Lessons, animations, key words and quick
 * checks are always free and never listed here. Owners switch these on /admin/plans.
 */
export const FEATURES = [
  {
    id: "ask",
    label: "Ask a question",
    detail: "The tutor answers questions about a lesson page.",
    allowance: "free questions a day",
  },
  {
    id: "chapter_tests",
    label: "Chapter tests with AI marking",
    detail: "Written answers (typed or photographed) marked point by point.",
    allowance: "free tests per child",
  },
  {
    id: "board_questions",
    label: "Past board questions",
    detail: "CBSE board questions with model answers in each chapter.",
    allowance: null,
  },
  {
    id: "parent_extras",
    label: "Parent extras",
    detail: "Weekly email, quiz and test scores, and \"Talk with your child tonight\".",
    allowance: null,
  },
  {
    id: "extra_children",
    label: "More than one child",
    detail: "Adding more children to a family.",
    allowance: "children included",
  },
] as const;

export type FeatureId = (typeof FEATURES)[number]["id"];
export type FeatureRule = { mode: "free" | "paid"; freeAllowance: number };

/** Used when the table can't be read: everything free, as in the pilot. */
const OPEN: FeatureRule = { mode: "free", freeAllowance: 0 };

export async function featureRules(client: ServerSupabase | AdminSupabase): Promise<Record<FeatureId, FeatureRule>> {
  const { data, error } = await client.from("feature_access").select("feature, mode, free_allowance");
  if (error) console.error("feature rules: read failed", error);
  const out = Object.fromEntries(FEATURES.map((f) => [f.id, OPEN])) as Record<FeatureId, FeatureRule>;
  for (const row of data ?? []) {
    if (row.feature in out) {
      out[row.feature as FeatureId] = { mode: row.mode === "paid" ? "paid" : "free", freeAllowance: row.free_allowance };
    }
  }
  return out;
}

export async function featureRule(client: ServerSupabase | AdminSupabase, id: FeatureId): Promise<FeatureRule> {
  return (await featureRules(client))[id];
}

/**
 * Whether a family may use a feature. `used` is how many free uses it has had (per the
 * feature's count); pass 0 for features without an allowance.
 */
export function mayUse(rule: FeatureRule, paid: boolean, used = 0): boolean {
  if (rule.mode === "free" || paid) return true;
  return used < rule.freeAllowance;
}

/** True when the student's family is on the paid plan. */
export async function studentOnPaidPlan(client: ServerSupabase | AdminSupabase, studentId: string): Promise<boolean> {
  const { data, error } = await client.from("students").select("families(plan)").eq("id", studentId).maybeSingle();
  if (error) console.error("plan check failed", error);
  return data?.families?.plan === "paid";
}

/** Shown wherever a paid-only feature is locked. */
export const PAID_NOTE = "This is part of the SmartTutor plan. A parent can see the Pricing page to switch it on.";
