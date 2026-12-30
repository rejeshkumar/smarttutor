import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { GuessPractice } from "@/components/papers/GuessPractice";
import { Icon } from "@/components/ui/Icon";
import { guessChapters, practiceQuestions } from "@/lib/papers/guess";
import { guessPage } from "@/lib/papers/guess-page";

export default function GuessChapterPage(props: PageProps<"/papers/guess/[chapter]">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading…</p>}>
      <Chapter {...props} />
    </Suspense>
  );
}

async function Chapter({ params, searchParams }: PageProps<"/papers/guess/[chapter]">) {
  await io(); // sign-in checks depend on the current time
  const { chapter: code } = await params;
  const { student, active, learner, papers } = await guessPage(searchParams);
  const chapter = guessChapters(papers, student.gradeLevel).find((c) => c.code === code);
  if (!chapter) notFound();
  const back = `/papers/guess?student=${student.id}`;
  return (
    <>
      <AppHeader studentId={active?.id} studentName={active?.displayName} showParent={!learner} tab="practise" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <Link href={back} className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm text-brand-700">
          <Icon name="chevronLeft" className="h-4 w-4" /> All chapters
        </Link>
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Most expected questions</p>
          <h1 className="text-2xl font-bold leading-snug">{chapter.title}</h1>
        </div>
        <GuessPractice studentId={student.id} questions={practiceQuestions(papers, student.gradeLevel, code)} backHref={back} />
      </main>
    </>
  );
}
