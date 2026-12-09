import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isFullAdmin } from "@/lib/admin/auth";
import { lastNudgeText, NEVER_STARTED_AFTER_DAYS, NUDGE_AFTER_DAYS, studentStatus } from "@/lib/admin/students";
import { listStudentActivity } from "@/lib/admin/students-data";
import { loadQuizAttempts } from "@/lib/parent/load";
import { percentRight, quizTotalsByStudent } from "@/lib/parent/quiz";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { formatDuration, formatLastActive } from "@/lib/parent/report";
import { createServerSupabase } from "@/lib/supabase/server";
import { NoStudentsAccess } from "./ui";

export default function StudentsPage({ searchParams }: PageProps<"/admin/students">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading students…</p>}>
      <Students searchParams={searchParams} />
    </Suspense>
  );
}

async function Students({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login?next=/admin/students");
  if (!(await isFullAdmin(supabase))) return <NoStudentsAccess />;

  const params = await searchParams;
  await io();
  const now = new Date();
  let activity;
  try {
    activity = await listStudentActivity(supabase);
  } catch (error) {
    console.error("admin students: student list failed to load", error);
    return <LoadError what="the student list" error={error} />;
  }
  const rows = activity.map((a) => ({ a, s: studentStatus(a, now) }));
  // Quick-check scores are read with the server secret key, now that we know this is an admin.
  const adminDb = createAdminSupabase();
  // A failed read hides the column instead of breaking the page.
  let quizError: unknown = null;
  const quiz = adminDb
    ? await loadQuizAttempts(adminDb).then(quizTotalsByStudent, (error: unknown) => {
        console.error("admin students: quick-check scores failed to load", error);
        quizError = error;
        return null;
      })
    : null;
  const grades = [...new Set(rows.map((r) => r.a.grade_level))].sort((x, y) => Number(x) - Number(y));
  const grade = typeof params.grade === "string" && grades.includes(params.grade) ? params.grade : null;
  const inGrade = rows.filter((r) => !grade || r.a.grade_level === grade);
  const needs = inGrade.filter((r) => r.s.need);
  const showAll = params.show === "all" || needs.length === 0;
  const shown = (showAll ? inGrade : needs).sort(
    (x, y) => Number(Boolean(y.s.need)) - Number(Boolean(x.s.need)) || (y.s.need?.days ?? 0) - (x.s.need?.days ?? 0),
  );
  const href = (show: "needs" | "all", g: string | null) =>
    `/admin/students?show=${show}${g ? `&grade=${g}` : ""}`;

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Students</h1>
        <p className="text-slate-600">
          {inGrade.length} {inGrade.length === 1 ? "student" : "students"}
          {grade ? ` in Grade ${grade}` : ""}.{" "}
          {needs.length > 0 ? (
            <strong className="text-orange-800">{needs.length} could use a nudge.</strong>
          ) : (
            "Nobody needs a nudge right now."
          )}
        </p>
      </div>

      {quizError != null && (
        <p className="text-sm text-amber-800">Quick-check scores couldn&apos;t load: {errorText(quizError)}</p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Pill href={href("needs", grade)} active={!showAll}>
          Needs a nudge · {needs.length}
        </Pill>
        <Pill href={href("all", grade)} active={showAll}>
          All students · {inGrade.length}
        </Pill>
        {grades.length > 1 && (
          <nav aria-label="Grades" className="ml-auto flex flex-wrap gap-1 text-sm">
            <GradeLink href={href(showAll ? "all" : "needs", null)} active={!grade}>
              All grades
            </GradeLink>
            {grades.map((g) => (
              <GradeLink key={g} href={href(showAll ? "all" : "needs", g)} active={grade === g}>
                Grade {g}
              </GradeLink>
            ))}
          </nav>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="text-slate-600">No students yet.</p>
      ) : (
        <>
          {/* Phones: one card per student, with Nudge only when one is due. */}
          <ul className="flex flex-col gap-3 sm:hidden">
            {shown.map(({ a, s }) => {
              const q = quiz?.get(a.student_id);
              return (
                <li key={a.student_id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/admin/students/${a.student_id}`} className="flex min-w-0 flex-col">
                      <span className="truncate font-semibold text-slate-900">{a.display_name}</span>
                      <span className="text-[13px] text-slate-500">Grade {a.grade_level}</span>
                    </Link>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${
                        s.need ? "bg-orange-100 text-orange-800" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {s.need ? s.need.label : s.note}
                    </span>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <dt className="text-[12px] text-slate-500">Last active</dt>
                      <dd className="text-slate-800">{a.last_seen_at ? formatLastActive(a.last_seen_at, now) : "Never"}</dd>
                    </div>
                    <div>
                      <dt className="text-[12px] text-slate-500">This week</dt>
                      <dd className="text-slate-800">{a.week_seconds > 0 ? formatDuration(a.week_seconds) : "—"}</dd>
                    </div>
                    {quiz && (
                      <div>
                        <dt className="text-[12px] text-slate-500">Quick checks</dt>
                        <dd className="text-slate-800">{q ? `${q.sectionsPassed}/${q.sectionsTried} · ${percentRight(q)}` : "—"}</dd>
                      </div>
                    )}
                  </dl>
                  <p className="text-[13px] text-slate-500">{s.blocked ?? lastNudgeText(a, now)}</p>
                  {s.need && !s.blocked ? (
                    <Link
                      href={`/admin/students/${a.student_id}?nudge=1`}
                      className="flex h-11 items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white hover:bg-brand-700"
                    >
                      Nudge {a.display_name.split(" ")[0]}
                    </Link>
                  ) : (
                    <Link href={`/admin/students/${a.student_id}`} className="text-sm font-semibold text-brand-700">
                      See progress
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white sm:block">
          <table className="w-full min-w-[820px] text-left text-[15px]">
            <thead className="text-[13px] text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Student</th>
                <th className="px-3 py-3 font-semibold">Last active</th>
                <th className="px-3 py-3 font-semibold">This week</th>
                {quiz && <th className="px-3 py-3 font-semibold">Quick checks</th>}
                <th className="px-3 py-3 font-semibold">Why</th>
                <th className="px-5 py-3">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map(({ a, s }) => (
                <tr key={a.student_id} className="border-t border-slate-100 align-top">
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/students/${a.student_id}`} className="font-semibold text-slate-900 hover:underline">
                      {a.display_name}
                    </Link>
                    <div className="text-[13px] text-slate-500">Grade {a.grade_level}</div>
                  </td>
                  <td className="px-3 py-3.5 text-slate-700">{a.last_seen_at ? formatLastActive(a.last_seen_at, now) : "Never"}</td>
                  <td className="px-3 py-3.5 text-slate-700">{a.week_seconds > 0 ? formatDuration(a.week_seconds) : "—"}</td>
                  {quiz && (
                    <td className="px-3 py-3.5 text-slate-700">
                      {quiz.get(a.student_id) ? (
                        <>
                          {quiz.get(a.student_id)!.sectionsPassed} of {quiz.get(a.student_id)!.sectionsTried} passed
                          <div className="text-[13px] text-slate-500">{percentRight(quiz.get(a.student_id)!)} right</div>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                  )}
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${
                        s.need ? "bg-orange-100 text-orange-800" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {s.need ? s.need.label : s.note}
                    </span>
                    <div className="text-[13px] text-slate-500">{s.blocked ?? lastNudgeText(a, now)}</div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {!s.blocked && (
                      <Link
                        href={`/admin/students/${a.student_id}?nudge=1`}
                        className={`inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold ${
                          s.need
                            ? "bg-brand-600 text-white hover:bg-brand-700"
                            : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        Nudge
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <p className="text-sm text-slate-500">
        A student needs a nudge when they haven&apos;t learned for {NUDGE_AFTER_DAYS} days, haven&apos;t finished a page for{" "}
        {NUDGE_AFTER_DAYS} days, or never started {NEVER_STARTED_AFTER_DAYS} days after joining. Nudges need parent consent,
        and each student gets at most one every 3 days. Click a name to see their progress.
      </p>
    </>
  );
}

function Pill({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-semibold ${
        active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
      }`}
    >
      {children}
    </Link>
  );
}

function GradeLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-md px-2.5 py-1.5 ${active ? "bg-slate-200 font-semibold text-slate-900" : "text-slate-600 hover:bg-slate-100"}`}
    >
      {children}
    </Link>
  );
}

function errorText(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) return String((error as { message: unknown }).message);
  return String(error);
}

function LoadError({ what, error }: { what: string; error: unknown }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 p-5">
      <h1 className="text-xl font-bold">Students</h1>
      <p className="text-amber-900">
        Couldn&apos;t load {what}: {errorText(error)}
      </p>
    </div>
  );
}
