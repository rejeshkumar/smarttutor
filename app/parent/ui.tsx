import Link from "next/link";

/** Progress / Settings switch shown at the top of both Parent pages. */
export function ParentTabs({ current }: { current: "progress" | "settings" }) {
  const tab = (key: typeof current, href: string, label: string) => (
    <Link
      href={href}
      aria-current={current === key ? "page" : undefined}
      className={`rounded-full px-4 py-2 text-sm font-medium ${
        current === key ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Parent pages" className="flex gap-1">
      {tab("progress", "/parent", "Progress")}
      {tab("settings", "/parent/settings", "Settings")}
    </nav>
  );
}

export function ConsentBanner({ again }: { again: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4">
      <p className="text-amber-900">
        {again
          ? "We've updated how we use children's data. Please review and give consent again."
          : "Please give parent consent. It's needed for your children's own logins and the weekly email."}
      </p>
      <Link href="/parent/consent" className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
        Review and give consent
      </Link>
    </div>
  );
}

export function ProgressBar({ done, total, label }: { done: number; total: number; label?: string }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className="block h-2 w-full overflow-hidden rounded-full bg-slate-200"
    >
      <span className="block h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
    </span>
  );
}
