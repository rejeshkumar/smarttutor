import Link from "next/link";

export function AppHeader({ studentName }: { studentName?: string }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
        <Link href="/dashboard" className="font-bold text-brand-700">
          SmartTutor
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {studentName && <span className="text-slate-600">Learning as {studentName}</span>}
          <form action="/auth/signout" method="post">
            <button type="submit" className="text-slate-600 underline hover:text-slate-900">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
