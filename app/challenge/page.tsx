import { io } from "next/cache";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { isAdmin } from "@/lib/admin/auth";
import { parseChallenge } from "@/lib/motivation/challenge";
import { loadChallengeStatus } from "@/lib/motivation/load";
import { getActiveStudent, isLearnerAccount } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";
import { ChallengePlayer } from "./ChallengePlayer";

export default function ChallengePage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-xl px-6 py-10 text-slate-500">Loading…</p>}>
      <Challenge />
    </Suspense>
  );
}

async function Challenge() {
  await io(); // streaks, sign-in checks and the challenge clock depend on the current time
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const [active, admin, learner] = await Promise.all([getActiveStudent(supabase), isAdmin(supabase), isLearnerAccount(supabase)]);
  if (!active) redirect("/dashboard");

  const status = await loadChallengeStatus(supabase, active.id);
  // Opened already today: reopening keeps the first start time, so this just reads it back.
  const initial = status?.started
    ? parseChallenge((await supabase.rpc("start_daily_challenge", { p_student_id: active.id })).data)
    : null;

  return (
    <>
      <AppHeader studentId={active.id} studentName={active.displayName} showAdmin={admin} showParent={!learner} />
      <main className="relative mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-6 sm:py-10">
        {status && !status.available ? (
          <p className="text-slate-600">There&apos;s no challenge for your class yet. Check back soon.</p>
        ) : (
          <ChallengePlayer studentId={active.id} name={active.displayName} initial={initial} buddyStyle={active.buddyStyle} />
        )}
      </main>
    </>
  );
}
