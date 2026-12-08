"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Curriculum / Students switch at the top of every admin page. */
export function AdminTabs() {
  return <Tabs students={usePathname().startsWith("/admin/students")} />;
}

/** The tabs themselves; with students undefined (while loading) neither tab is marked. */
export function Tabs({ students }: { students?: boolean }) {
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
      {tab(students === false, "/admin", "Curriculum")}
      {tab(students === true, "/admin/students", "Students")}
    </nav>
  );
}
