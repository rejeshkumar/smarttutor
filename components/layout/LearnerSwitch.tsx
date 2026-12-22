import Link from "next/link";
import { selectStudent } from "@/app/dashboard/actions";
import type { StudentSummary } from "@/lib/students/active";

/** Who is learning now, for families where children share a parent's sign-in. */
export function LearnerSwitch({ students, activeId, userId }: { students: StudentSummary[]; activeId?: string; userId: string }) {
  const pill = "flex min-h-11 items-center rounded-full border px-4";
  return (
    <nav aria-label="Choose a learner" className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-slate-600">Learning as</span>
      {students.map((s) =>
        s.authUserId && s.authUserId !== userId ? (
          <Link
            key={s.id}
            href="/parent"
            title="This child signs in with their own login. Follow their progress in the Parent view."
            className={`${pill} border-dashed border-slate-300 text-slate-600 hover:bg-slate-100`}
          >
            {s.displayName} · own login
          </Link>
        ) : (
          <form key={s.id} action={selectStudent}>
            <input type="hidden" name="studentId" value={s.id} />
            <button
              type="submit"
              aria-pressed={activeId === s.id}
              className={`${pill} font-medium ${
                activeId === s.id ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-300 bg-white hover:bg-slate-100"
              }`}
            >
              {s.displayName}
            </button>
          </form>
        ),
      )}
    </nav>
  );
}
