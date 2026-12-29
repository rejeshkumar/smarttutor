import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Icon } from "@/components/ui/Icon";
import { guessChapters } from "@/lib/papers/guess";
import { guessPage } from "@/lib/papers/guess-page";
import { DISCIPLINES, DISCIPLINE_NAMES } from "@/lib/papers/science";

export default function GuessChaptersPage({ searchParams }: PageProps<"/papers/guess">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading…</p>}>
      <Chapters searchParams={searchParams} />
    </Suspense>
  );
}

/** The guess papers' questions by chapter, with how many marks each chapter carries in them. */
async function Chapters({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await io(); // sign-in checks depend on the current time
  const { student, active, learner, papers } = await guessPage(searchParams);
  const chapters = guessChapters(papers, student.gradeLevel);
  const most = Math.max(...chapters.map((c) => c.marks));
  const count = `${papers.length} ${papers.length === 1 ? "paper" : "papers"}`;
  return (
    <>
      <AppHeader studentId={active?.id} studentName={active?.displayName} showParent={!learner} tab="practise" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <Link href={`/papers?student=${student.id}`} className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm text-brand-700">
          <Icon name="chevronLeft" className="h-4 w-4" /> Board-style papers
        </Link>
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Class {student.gradeLevel} · Science</p>
          <h1 className="text-2xl font-bold leading-snug">Most expected questions by chapter</h1>
          <p className="text-slate-600">
            Every question from the {count}, with answers and marking steps. No clock. The bars show how many marks each chapter carries in
            these papers. If you want to sit a paper as a test, do that first.
          </p>
        </div>
        {DISCIPLINES.map((d) => {
          const mine = chapters.filter((c) => c.discipline === d);
          if (mine.length === 0) return null;
          return (
            <section key={d} aria-labelledby={`d-${d}`} className="flex flex-col gap-2">
              <h2 id={`d-${d}`} className="font-semibold">
                {DISCIPLINE_NAMES[d]}
              </h2>
              <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {mine.map((c) => (
                  <li key={c.code} className="border-t border-slate-100 first:border-t-0">
                    <Link href={`/papers/guess/${c.code}?student=${student.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-medium">{c.title}</span>
                          <span className="shrink-0 text-sm font-semibold">{c.marks} marks</span>
                        </span>
                        <span aria-hidden className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <span className="block h-full rounded-full bg-brand-600" style={{ width: `${Math.round((c.marks / most) * 100)}%` }} />
                        </span>
                        <span className="text-xs text-slate-500">
                          {c.questions} questions in {count}
                        </span>
                      </span>
                      <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-slate-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </main>
    </>
  );
}
