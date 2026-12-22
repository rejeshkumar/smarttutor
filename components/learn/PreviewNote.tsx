import { clearClassPreview } from "@/app/dashboard/actions";

/** Tells an admin they are looking at another class, or at unpublished subjects. */
export function PreviewNote({ grade, drafts, ownGrade }: { grade: string; drafts: boolean; ownGrade: string }) {
  return (
    <aside
      aria-label="Admin preview"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4"
    >
      <p className="min-w-0 flex-[1_1_20rem] text-amber-900">
        <strong>Admin preview:</strong> you&apos;re seeing Grade {grade} as a learner
        {drafts ? ", including subjects that aren't published yet" : ""}. Learners don&apos;t see this.
      </p>
      <form action={clearClassPreview}>
        <button
          type="submit"
          className="min-h-11 rounded-lg border border-amber-400 bg-white px-4 font-semibold text-amber-900 hover:bg-amber-100"
        >
          Back to Grade {ownGrade}
        </button>
      </form>
    </aside>
  );
}
