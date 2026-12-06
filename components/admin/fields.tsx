import Link from "next/link";
import type { ReactNode } from "react";

export const inputClass = "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm";
export const primaryButton =
  "rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60";
export const secondaryButton =
  "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-100 disabled:opacity-60";
export const dangerButton =
  "rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60";

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`flex flex-col gap-1 text-sm font-medium ${className}`}>
      {label}
      {children}
    </label>
  );
}

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  review: "bg-amber-100 text-amber-800",
  published: "bg-green-100 text-green-800",
  retired: "bg-slate-200 text-slate-500 line-through",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[status] ?? ""}`}>
      {status}
    </span>
  );
}

/** Marks content the AI drafted, so reviewers know to check it. */
export function AiBadge() {
  return (
    <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-800" title="Drafted by AI from the textbook PDF">
      AI draft
    </span>
  );
}

export function StatusSelect({ name = "status", defaultValue }: { name?: string; defaultValue: string }) {
  return (
    <select name={name} defaultValue={defaultValue} className={inputClass}>
      <option value="draft">Draft (hidden from learners)</option>
      <option value="review">In review (hidden from learners)</option>
      <option value="published">Published (learners see it)</option>
      <option value="retired">Retired (hidden from learners)</option>
    </select>
  );
}

export function Breadcrumbs({ items }: { items: Array<{ href?: string; label: string }> }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden>/</span>}
            {item.href ? (
              <Link href={item.href} className="underline hover:text-slate-800">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-slate-800">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
