import { INDIA_TZ } from "@/lib/parent/report";

// Seven small bars, oldest first, ending today: which days this week had any learning.
export function WeekStrip({ days }: { days: { day: string; seconds: number }[] }) {
  const total = days.reduce((n, d) => n + d.seconds, 0);
  const minutes = Math.round(total / 60);
  const active = days.filter((d) => d.seconds >= 60).length;
  const summary =
    total < 60
      ? "No learning yet this week. One page is a good start."
      : `${minutes} min on ${active} ${active === 1 ? "day" : "days"} this week. Keep it going.`;
  const letter = (day: string) =>
    new Intl.DateTimeFormat("en-IN", { weekday: "narrow", timeZone: INDIA_TZ }).format(new Date(`${day}T12:00:00+05:30`));
  return (
    <div className="flex flex-col gap-2">
      <p className="text-slate-600">{summary}</p>
      <ol className="flex max-w-sm gap-1.5" aria-label="Learning this week">
        {days.map((d, i) => {
          const on = d.seconds >= 60;
          const today = i === days.length - 1;
          return (
            <li key={d.day} className={`flex flex-1 flex-col items-center gap-1 text-xs ${today ? "font-semibold text-slate-900" : "text-slate-400"}`}>
              <span className={`h-2 w-full rounded-full ${on ? "bg-brand-600" : "bg-slate-200"}`} aria-hidden />
              <span aria-hidden>{letter(d.day)}</span>
              <span className="sr-only">
                {d.day}: {on ? `${Math.round(d.seconds / 60)} min` : "no learning"}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
