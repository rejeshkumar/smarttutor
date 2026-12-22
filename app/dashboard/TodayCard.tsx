import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { listHeading, type TodayList } from "@/lib/today/list";

/** The short list after the lesson: it can be finished, and says so. */
export function TodayCard({ today }: { today: TodayList }) {
  if (today.items.length === 0) return null;
  return (
    <section aria-labelledby="today-title" className="flex flex-col gap-2">
      <h2 id="today-title" className="font-semibold text-slate-900">
        {listHeading(today)}
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {today.items.map((i) => (
          <li key={i.key}>
            <Link
              href={i.href}
              className="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 hover:border-slate-300"
            >
              <span
                aria-hidden
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                  i.done ? "bg-[#047857] text-white" : "border-2 border-slate-400"
                }`}
              >
                {i.done && <Icon name="check" className="h-4 w-4" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-slate-900">{i.title}</span>
                <span className="block text-sm text-slate-600">{i.detail}</span>
              </span>
              <Icon name="chevronRight" className="h-5 w-5 shrink-0 text-slate-400" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
