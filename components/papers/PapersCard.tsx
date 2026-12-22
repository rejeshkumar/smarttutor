import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

/** Home: board-style Maths and Science papers, for learners whose class has either book. */
export function PapersCard() {
  return (
    <Link
      href="/papers"
      className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-300 sm:p-5"
    >
      <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
        <Icon name="file" className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold">Board-style paper</span>
        <span className="block text-sm text-slate-600">Maths or Science: pick chapters and 25, 50 or 80 marks. A new paper, set and marked the CBSE way.</span>
      </span>
      <Icon name="chevronRight" className="h-5 w-5 shrink-0 text-slate-400" />
    </Link>
  );
}
