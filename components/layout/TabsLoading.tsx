import { TabBar, type Tab } from "./TabBar";

/** While a tab loads: the header and bar stay where they are, so the screen doesn't jump. */
export function TabsLoading({ tab }: { tab: Tab }) {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-[3.75rem] max-w-5xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <span className="font-bold text-brand-700">SmartTutor</span>
          <TabBar current={tab} />
          <span aria-hidden className="h-9 w-9 rounded-full bg-slate-100" />
        </div>
      </header>
      <p className="mx-auto w-full max-w-5xl px-4 py-6 text-slate-500 sm:px-6">Loading…</p>
    </>
  );
}
