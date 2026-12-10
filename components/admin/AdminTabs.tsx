"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Section = "curriculum" | "students" | "usage" | "plans";

/** Curriculum / Students / Usage / Plans switch at the top of every admin page. */
export function AdminTabs() {
  const path = usePathname();
  const current: Section = path.startsWith("/admin/students")
    ? "students"
    : path.startsWith("/admin/usage")
      ? "usage"
      : path.startsWith("/admin/plans")
        ? "plans"
        : "curriculum";
  return <Tabs current={current} />;
}

/** The tabs themselves; with current undefined (while loading) no tab is marked. */
export function Tabs({ current }: { current?: Section }) {
  const tab = (active: boolean, href: string, label: string) => (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-4 py-2 text-sm font-medium ${
        active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Admin pages" className="-mb-2 flex gap-1">
      {tab(current === "curriculum", "/admin", "Curriculum")}
      {tab(current === "students", "/admin/students", "Students")}
      {tab(current === "usage", "/admin/usage", "Usage")}
      {tab(current === "plans", "/admin/plans", "Plans")}
    </nav>
  );
}
