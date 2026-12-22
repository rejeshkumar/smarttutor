import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";

export type Tab = "home" | "learn" | "practise" | "me";

const TABS: { key: Tab; href: string; label: string; icon: IconName }[] = [
  { key: "home", href: "/dashboard", label: "Home", icon: "home" },
  { key: "learn", href: "/learn", label: "Learn", icon: "book" },
  { key: "practise", href: "/practise", label: "Practise", icon: "check" },
  { key: "me", href: "/me", label: "Me", icon: "user" },
];

/**
 * The learner's four places. A bar at the bottom of phones, within reach of a thumb; on wide
 * screens it sits in the header. Lessons and tests leave it out, to keep the child on the task.
 */
export function TabBar({ current, meDot = false }: { current: Tab; meDot?: boolean }) {
  return (
    <nav
      aria-label="Main"
      className="st-tabs fixed inset-x-0 bottom-0 z-20 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:static md:gap-1 md:border-0 md:bg-transparent md:pb-0"
    >
      {TABS.map((t) => {
        const on = t.key === current;
        const dot = t.key === "me" && meDot;
        return (
          <Link
            key={t.key}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm font-medium md:min-h-11 md:flex-none md:flex-row md:gap-2 md:rounded-full md:px-4 ${
              on ? "text-brand-700 md:bg-brand-50" : "text-slate-600 hover:text-slate-900 md:hover:bg-slate-100"
            }`}
          >
            <span className="relative">
              <Icon name={t.icon} className="h-6 w-6 md:h-5 md:w-5" />
              {dot && <span aria-hidden className="absolute -top-0.5 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500" />}
            </span>
            {t.label}
            {dot && <span className="sr-only">, friend invites waiting</span>}
          </Link>
        );
      })}
    </nav>
  );
}
