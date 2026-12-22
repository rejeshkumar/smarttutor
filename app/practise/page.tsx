import { io } from "next/cache";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { TabsLoading } from "@/components/layout/TabsLoading";
import { ChallengeCard } from "@/components/motivation/ChallengeCard";
import { RevisionCard } from "@/components/motivation/RevisionCard";
import { PapersCard } from "@/components/papers/PapersCard";
import { ReadyCard } from "@/components/ready/ReadyCard";
import { listCurriculum } from "@/lib/curriculum/repository";
import { isMathsSubject, isScienceSubject } from "@/lib/exam/subject-style";
import { loadChallengeStatus } from "@/lib/motivation/load";
import { loadReadiness } from "@/lib/ready/load";
import { parseToday } from "@/lib/revision/cards";
import { requireLearner } from "@/lib/students/session";

/** Practise: revision cards, the daily challenge, board-style papers and the study plan. */
export default function PractisePage() {
  return (
    <Suspense fallback={<TabsLoading tab="practise" />}>
      <Practise />
    </Suspense>
  );
}

async function Practise() {
  await io(); // the challenge clock and the exam countdown depend on the current time
  const { supabase, active, admin, learner } = await requireLearner();
  const [curriculum, challenge, { data: rev }, ready] = await Promise.all([
    listCurriculum(supabase, { grade: active.gradeLevel }),
    loadChallengeStatus(supabase, active.id),
    supabase.rpc("revision_today", { p_student_id: active.id }),
    loadReadiness(supabase, active, new Date()),
  ]);
  return (
    <>
      <AppHeader studentId={active.id} studentName={active.displayName} showAdmin={admin} showParent={!learner} tab="practise" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-5 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-bold">Practise</h1>
        {curriculum.length > 0 && <RevisionCard today={parseToday(rev)} />}
        {challenge && <ChallengeCard status={challenge} />}
        {curriculum.some((v) => isMathsSubject(v.subject) || isScienceSubject(v.subject)) && <PapersCard />}
        {ready && ready.subjects.length > 0 && <ReadyCard ready={ready} />}
        {curriculum.length === 0 && (
          <p className="text-slate-600">No subjects are published for Grade {active.gradeLevel} yet. Check back soon.</p>
        )}
      </main>
    </>
  );
}
