import Link from "next/link";

export function NoStudentsAccess() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-bold">Admin access needed</h1>
      <p className="text-slate-600">Students&apos; progress is only shown to SmartTutor admins.</p>
      <Link href="/admin" className="text-brand-700 underline">
        Back to the curriculum
      </Link>
    </div>
  );
}
