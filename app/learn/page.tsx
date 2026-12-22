import { io } from "next/cache";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { TabsLoading } from "@/components/layout/TabsLoading";
import { PreviewNote } from "@/components/learn/PreviewNote";
import { SubjectChapters } from "@/components/learn/SubjectChapters";
import { loadLearning } from "@/lib/curriculum/learning";
import { requireLearner } from "@/lib/students/session";

/** Learn: every chapter of the learner's class, one subject at a time. */
export default function LearnPage() {
  return (
    <Suspense fallback={<TabsLoading tab="learn" />}>
      <Learn />
    </Suspense>
  );
}

async function Learn() {
  await io(); // sign-in checks depend on the current time
  const { supabase, active, admin, learner } = await requireLearner();
  const l = await loadLearning(supabase, active, admin, new Date());
  return (
    <>
      <AppHeader
        studentId={active.id}
        studentName={active.displayName}
        showAdmin={admin}
        showParent={!learner}
        classPreview={admin ? { grade: l.grade, ownGrade: active.gradeLevel, drafts: l.includeDrafts } : undefined}
        tab="learn"
      />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-5 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-bold">Learn</h1>
        {l.previewing && <PreviewNote grade={l.grade} drafts={l.includeDrafts} ownGrade={active.gradeLevel} />}
        {l.initialSubjectId ? (
          <SubjectChapters key={`${active.id}-${l.grade}-${l.includeDrafts}`} groups={l.groups} initialId={l.initialSubjectId} />
        ) : (
          <p className="text-slate-600">
            {l.includeDrafts
              ? `There are no subjects for Grade ${l.grade} yet, published or draft.`
              : `No subjects are published for Grade ${l.grade} yet. Check back soon.`}
          </p>
        )}
      </main>
    </>
  );
}
