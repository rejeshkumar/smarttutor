import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isFullAdmin } from "@/lib/admin/auth";
import { FEATURES, featureRules } from "@/lib/billing/access";
import { PILOT_FREE, PLAN, rupees } from "@/lib/pricing/plan";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { setFamilyPlan } from "./actions";
import { FeatureForm } from "./FeatureForm";

export default function PlansPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading plans…</p>}>
      <Plans />
    </Suspense>
  );
}

async function Plans() {
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login?next=/admin/plans");
  if (!(await isFullAdmin(supabase))) return <p className="text-slate-600">Only an admin can see plans.</p>;
  await io();

  const rules = await featureRules(supabase);
  const admin = createAdminSupabase();
  const families = admin
    ? (
        await admin
          .from("families")
          .select("id, plan, created_at, owner_user_id, profiles!families_owner_user_id_fkey(display_name), students(display_name)")
          .order("created_at", { ascending: false })
          .limit(200)
      ).data ?? []
    : [];
  const paidOnly = FEATURES.filter((f) => rules[f.id].mode === "paid").length;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Plans and paid features</h1>
        <p className="max-w-2xl text-slate-600">
          Choose which features need the paid plan ({rupees(PLAN.monthlyRupees)} a month on the{" "}
          <Link href="/pricing" className="text-brand-700 underline">
            Pricing page
          </Link>
          ). Lessons, animations, key words and quick checks are always free.{" "}
          {paidOnly === 0
            ? "Right now everything is free for everyone (pilot)."
            : `${paidOnly} of ${FEATURES.length} features are paid-only now.`}
          {PILOT_FREE && " No payments are taken yet: mark a family as paid below by hand."}
        </p>
      </header>

      <section aria-labelledby="features" className="flex flex-col gap-3">
        <h2 id="features" className="text-lg font-semibold">
          Features
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {FEATURES.map((f) => (
            <FeatureForm
              key={f.id}
              feature={f.id}
              label={f.label}
              detail={f.detail}
              allowanceLabel={f.allowance}
              mode={rules[f.id].mode}
              allowance={rules[f.id].freeAllowance}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="families" className="flex flex-col gap-3">
        <h2 id="families" className="text-lg font-semibold">
          Families
        </h2>
        {!admin ? (
          <p className="text-sm text-slate-600">The server secret key isn&apos;t set, so families can&apos;t be listed.</p>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {families.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-[1_1_14rem]">
                  <p className="font-medium">{f.profiles?.display_name || "Unnamed parent"}</p>
                  <p className="text-sm text-slate-500">
                    {f.students.length === 0 ? "No children yet" : f.students.map((s) => s.display_name).join(", ")}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    f.plan === "paid" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {f.plan === "paid" ? "Paid" : "Free"}
                </span>
                <form action={setFamilyPlan}>
                  <input type="hidden" name="familyId" value={f.id} />
                  <input type="hidden" name="plan" value={f.plan === "paid" ? "free" : "paid"} />
                  <button type="submit" className="h-10 rounded-lg px-3 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">
                    {f.plan === "paid" ? "Move to free" : "Mark as paid"}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
