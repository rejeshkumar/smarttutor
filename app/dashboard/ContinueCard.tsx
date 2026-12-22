import Link from "next/link";
import { subjectTheme } from "@/lib/curriculum/subject-theme";
import { Icon } from "@/components/ui/Icon";
import type { ContinueTarget } from "@/lib/progress/continue";

// The one obvious next step on the dashboard: back to the exact page the lesson player reopens.
export function ContinueCard({ target, doneToday }: { target: ContinueTarget; doneToday: boolean }) {
  const theme = subjectTheme(target.chapter.subject);
  const left = target.pagesLeftInSection;
  return (
    <section
      aria-labelledby="continue-title"
      className={`flex flex-col gap-1 rounded-3xl p-5 text-white shadow-lg shadow-slate-300/60 dark:shadow-none sm:p-6 ${theme.card}`}
    >
      <p className="flex items-center justify-between gap-2 text-sm text-white">
        <span>
          {target.started ? "Continue" : "Start"} · {target.chapter.subject}
        </span>
        {doneToday && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-black/20 px-2.5 py-0.5 font-semibold">
            <Icon name="check" className="h-4 w-4" /> Done today
          </span>
        )}
      </p>
      <h2 id="continue-title" className="text-xl font-semibold leading-tight sm:text-2xl">
        {target.sectionCode} {target.sectionTitle}
      </h2>
      <p className="text-sm text-white">
        Ch {target.chapter.number} · {target.chapter.title}
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/25" aria-hidden>
        <div className="h-full rounded-full bg-[#fff]" style={{ width: `${Math.max(target.pct, 2)}%` }} />
      </div>
      <p className="flex flex-wrap justify-between gap-x-3 text-sm text-white">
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
