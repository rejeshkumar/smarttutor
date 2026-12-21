import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { formatMarks, percent } from "@/lib/exam/paper";

export type ParentPaperRow = {
  id: string;
  title: string;
  total_marks: number;
  created_at: string;
  submitted_at: string | null;
  score: number | null;
};

/** Parent view: the child's board-style Maths and Science papers, and a button to set a new one. */
export function ParentPapers({ childId, childName, papers }: { childId: string; childName: string; papers: ParentPaperRow[] }) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="papers-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="papers-heading" className="text-lg font-semibold">
            Board-style papers
          </h2>
          <p className="text-sm text-slate-600">Maths or Science, chosen chapters, 25, 50 or 80 marks: a new paper set the CBSE way, marked step by step.</p>
        </div>
        <Link
          href={`/papers?student=${childId}`}
          className="flex h-11 items-center gap-2 rounded-2xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Set a paper for {childName}
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      </div>
      {papers.length > 0 && (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl ring-1 ring-slate-100">
          {papers.slice(0, 5).map((p) => (
            <li key={p.id}>
              <Link href={`/papers/${p.id}`} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-50">
                <span className="min-w-0 flex-1 truncate">{p.title}</span>
                <span className="shrink-0 font-semibold">
                  {!p.submitted_at
                    ? "Not handed in yet"
                    : p.score === null
                      ? "Not marked yet"
                      : `${formatMarks(p.score)} / ${p.total_marks} (${percent(p.score, p.total_marks)}%)`}
                </span>
                <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-slate-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
