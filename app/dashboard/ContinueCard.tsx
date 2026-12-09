import Link from "next/link";
import { subjectTheme } from "@/lib/curriculum/subject-theme";
import type { ContinueTarget } from "@/lib/progress/continue";

// The one obvious next step on the dashboard: back to the exact page the lesson player reopens.
export function ContinueCard({ target }: { target: ContinueTarget }) {
  const theme = subjectTheme(target.chapter.subject);
  const left = target.pagesLeftInSection;
  return (
    <section
      aria-labelledby="continue-title"
      className={`flex flex-col gap-1 rounded-3xl p-5 text-white shadow-lg shadow-slate-300/60 dark:shadow-none sm:p-6 ${theme.card}`}
    >
      <p className="text-sm text-white/85">
        {target.started ? "Continue" : "Start"} · {target.chapter.subject}
      </p>
      <h2 id="continue-title" className="text-xl font-semibold leading-tight sm:text-2xl">
        {target.sectionCode} {target.sectionTitle}
      </h2>
      <p className="text-sm text-white/85">
        Ch {target.chapter.number} · {target.chapter.title}
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/25" aria-hidden>
        <div className="h-full rounded-full bg-[#fff]" style={{ width: `${Math.max(target.pct, 2)}%` }} />
      </div>
      <p className="flex flex-wrap justify-between gap-x-3 text-sm text-white/90">
        <span>
          Page {target.pageNumber} of {target.pageCount}
        </span>
        <span>
          {left === 0 ? "Quick check after this page" : `${left} more ${left === 1 ? "page" : "pages"} to the quick check`}
        </span>
      </p>
      <Link
        href={`/learn/${target.chapter.slug}`}
        className={`mt-4 flex h-12 items-center justify-center gap-1 rounded-2xl bg-white text-base font-semibold hover:bg-white/90 sm:max-w-xs ${theme.text}`}
      >
        {target.started ? "Continue" : "Start chapter"}
        <span aria-hidden>›</span>
      </Link>
    </section>
  );
}
