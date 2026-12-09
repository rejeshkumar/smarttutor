import Link from "next/link";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { NudgeForm } from "@/components/admin/NudgeForm";
import { isFullAdmin } from "@/lib/admin/auth";
import { cameBackOn, studentStatus, suggestedMessage } from "@/lib/admin/students";
import { listStudentActivity, type NudgeRecord } from "@/lib/admin/students-data";
import { loadChildReport, loadExamAttempts, loadQuizAttempts, type ExamAttemptRow } from "@/lib/parent/load";
import { buildQuizReport, type QuizReport } from "@/lib/parent/quiz";
import { type ChildReport, formatDuration, formatLastActive, INDIA_TZ } from "@/lib/parent/report";
import { chaptersInProgress, weekDetail, weekHeadline } from "@/lib/parent/summary";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { ChapterTests, ProgressBar, QuickChecks, WeekStrip } from "../../../parent/ui";
import { NoStudentsAccess } from "../ui";

export default function StudentPage({ params, searchParams }: PageProps<"/admin/students/[id]">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <Student params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const shortDate = new Intl.DateTimeFormat("en-IN", { timeZone: INDIA_TZ, day: "numeric", month: "short" });
const dayDate = (day: string) => new Date(`${day}T06:30:00Z`);

async function Student({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect(`/login?next=/admin/students/${id}`);
  if (!(await isFullAdmin(supabase))) return <NoStudentsAccess />;

  const activity = (await listStudentActivity(supabase)).find((a) => a.student_id === id);
  if (!activity) notFound();
  await io();
  const now = new Date();
  const status = studentStatus(activity, now);

  // Progress details are read with the server secret key, now that we know this is an admin.
  const admin = createAdminSupabase();
  let report: ChildReport | null = null;
  let quiz: QuizReport | null = null;
  let tests: ExamAttemptRow[] = [];
  let nudges: NudgeRecord[] = [];
  let days: Array<{ day: string; seconds: number }> = [];
  if (admin) {
    const [r, n, d, q, t] = await Promise.all([
      loadChildReport(admin, { id, gradeLevel: activity.grade_level }, now),
      admin
        .from("student_nudges")
        .select("id, created_at, reason, message, email_parent, in_app, email_status")
        .eq("student_id", id)
        .order("created_at", { ascending: false })
        .limit(10),
      admin.from("learning_time_daily").select("day, seconds").eq("student_id", id),
      loadQuizAttempts(admin, [id]).catch((error: unknown) => {
        console.error("admin student: quick-check scores failed to load", error);
        return null;
      }),
      loadExamAttempts(admin, [id]).catch((error: unknown) => {
        console.error("admin student: chapter tests failed to load", error);
        return [];
      }),
    ]);
    tests = t;
    report = r;
    quiz = q ? buildQuizReport(r, q) : null;
    nudges = n.data ?? [];
    days = d.data ?? [];
  }

  const first = activity.display_name.trim().split(/\s+/)[0];
  const facts = [
    `Grade ${activity.grade_level}`,
    activity.has_own_login ? "Own login" : "Learns through a parent's account",
    activity.consent_status === "granted" ? "Parent consent given" : "No parent consent yet",
    !activity.nudge_email && "Parent turned off reminder emails",
  ].filter(Boolean);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Link href="/admin/students" className="text-sm text-brand-700 hover:underline">
        ← All students
      </Link>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">{activity.display_name}</h1>
        <p className="text-sm text-slate-500">{facts.join(" · ")}</p>
      </div>

      <NudgeForm
        studentId={id}
        name={first}
        reason={status.need?.label ?? null}
        blocked={status.blocked}
        emailAllowed={activity.nudge_email}
        initialMessage={suggestedMessage(activity.display_name, activity, status.need?.kind ?? null)}
        startOpen={query.nudge === "1"}
      />

      <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex min-w-0 flex-[1_1_18rem] flex-col gap-2">
          <p className="text-sm font-semibold text-slate-500">
            {activity.last_seen_at ? `Last active ${formatLastActive(activity.last_seen_at, now)}` : "Not started yet"}
          </p>
          <p className="text-xl leading-snug font-semibold">
            {report ? weekHeadline(first, report) : `${formatDuration(activity.week_seconds)} of learning this week.`}
          </p>
          {status.need && (
            <p>
              <span className="inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-[13px] font-semibold text-orange-800">
                {status.need.label}
              </span>
            </p>
          )}
          {report && weekDetail(report) && <p className="text-slate-600">{weekDetail(report)}</p>}
        </div>
        {report && <WeekStrip days={report.week.days} />}
      </section>

      {!admin && (
        <p className="text-sm text-slate-600">
          Subject progress and nudge history need the server secret key (SUPABASE_SECRET_KEY) to be set.
        </p>
      )}

      {report && report.subjects.length > 0 && (
        <section aria-labelledby="subjects" className="flex flex-col gap-3">
          <h2 id="subjects" className="text-lg font-semibold">
            Progress by subject
          </h2>
          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {report.subjects.map((subject) => {
              const done = subject.chapters.reduce((n, c) => n + c.pagesDone, 0);
              const total = subject.chapters.reduce((n, c) => n + c.pagesTotal, 0);
              const pct = total ? Math.round((done / total) * 100) : 0;
              const current = chaptersInProgress({ ...report, subjects: [subject] })[0];
              const checks = subject.chapters.reduce(
                (t, c) => ({ tried: t.tried + (quiz?.byChapter[c.id]?.tried ?? 0), passed: t.passed + (quiz?.byChapter[c.id]?.passed ?? 0) }),
                { tried: 0, passed: 0 },
              );
              return (
                <li key={subject.label} className="flex flex-col gap-2 px-5 py-4">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="font-semibold">{subject.label}</span>
                    <span className="text-sm text-slate-600">
                      {done} of {total} pages · {pct}%
                    </span>
                  </div>
                  <ProgressBar done={done} total={total} label={`${subject.label} pages done`} />
                  <span className="text-sm text-slate-500">
                    {current
                      ? `Last on Ch ${current.chapterNumber}, ${current.title} (${current.pagesDone} of ${current.pagesTotal} pages), ${formatLastActive(current.lastSeenAt, now)}`
                      : "Not started"}
                    {checks.tried > 0 && ` · ${checks.passed} of ${checks.tried} quick checks passed`}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <ChapterTests tests={tests} now={now} limit={8} linkToPaper={false} />

      {quiz && <QuickChecks quiz={quiz} now={now} limit={8} />}

      {admin && (
        <section aria-labelledby="nudges" className="flex flex-col gap-3">
          <h2 id="nudges" className="text-lg font-semibold">
            Nudges
          </h2>
          {nudges.length === 0 ? (
            <p className="text-sm text-slate-600">No nudges yet.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm text-slate-700">
              {nudges.map((n) => {
                const back = cameBackOn(n.created_at, days, activity.last_seen_at);
                const how = [
                  n.email_parent && (n.email_status === "failed" ? "Email to parent (didn't send)" : "Email to parent"),
                  n.in_app && "Note in the app",
                ]
                  .filter(Boolean)
                  .join(" + ");
                return (
                  <li key={n.id}>
                    {shortDate.format(new Date(n.created_at))} · {how} · “{n.message}”
                    {back && (
                      <span className="font-semibold text-green-800">
                        {" "}
                        · {first} came back {shortDate.format(dayDate(back))}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
