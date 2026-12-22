import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { Icon } from "@/components/ui/Icon";
import { isAdmin } from "@/lib/admin/auth";
import { loadLook } from "@/lib/look/load";
import { levelProgress } from "@/lib/motivation/levels";
import { loadMotivation } from "@/lib/motivation/load";
import { getActiveStudent, isLearnerAccount } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";
import { StylePicker } from "./StylePicker";

export default function StylePage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading…</p>}>
      <Style />
    </Suspense>
  );
}

async function Style() {
  await io(); // the learner's level depends on what they did up to now
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const [active, admin, learner] = await Promise.all([getActiveStudent(supabase), isAdmin(supabase), isLearnerAccount(supabase)]);
  if (!active) redirect("/dashboard");
  const [m, look] = await Promise.all([loadMotivation(supabase, active.id), loadLook(supabase, active.id)]);
  const xp = m?.xp ?? 0;

  return (
    <>
      <AppHeader studentId={active.id} studentName={active.displayName} showAdmin={admin} showParent={!learner} />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:py-10">
        <Link href="/dashboard" className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-slate-600 hover:text-slate-900">
          <Icon name="chevronLeft" className="h-4 w-4" /> Home
        </Link>
        <StylePicker
          studentId={active.id}
          name={active.displayName}
          level={levelProgress(xp).level}
          initialAvatar={look.avatar?.key ?? null}
          initialTheme={look.theme.key}
        />
      </main>
    </>
  );
}
