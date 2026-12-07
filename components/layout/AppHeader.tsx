import Link from "next/link";

export function AppHeader({
  studentName,
  showAdmin,
  showParent = true,
  wide = false,
}: {
  studentName?: string;
  showAdmin?: boolean;
  /** False for a child's own login, which has no Parent view. */
  showParent?: boolean;
  /** Match the wider lesson reading layout. */
  wide?: boolean;
}) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className={`mx-auto flex items-center justify-between gap-4 px-4 py-3 sm:px-6 ${wide ? "max-w-7xl" : "max-w-5xl"}`}>
        <Link href="/dashboard" className="font-bold text-brand-700">
          SmartTutor
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {studentName && <span className="hidden text-slate-600 sm:inline">Learning as {studentName}</span>}
          {showParent && (
            <Link href="/parent" className="font-medium text-brand-700 underline">
              Parent view
            </Link>
          )}
          {showAdmin && (
            <Link href="/admin" className="font-medium text-brand-700 underline">
              Admin
            </Link>
          )}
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
