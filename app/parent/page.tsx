import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { isAdmin } from "@/lib/admin/auth";
import { emailConfigured } from "@/lib/email/resend";
import { CONSENT_NOTICE_VERSION } from "@/lib/parent/consent";
import { loadChildReport } from "@/lib/parent/load";
import { type ChildReport, formatDuration, formatLastActive, INDIA_TZ } from "@/lib/parent/report";
import { listAccessibleStudents, type StudentSummary } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";
import { removeChildLogin, setWeeklyEmail, withdrawConsent } from "./actions";
import { CreateLoginForm, ResetPasswordForm, TestEmailButton } from "./forms";

export default function ParentPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-5xl px-6 py-10 text-slate-500">Loading progress…</p>}>
      <ParentProgress />
    </Suspense>
  );
}

async function ParentProgress() {
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const [students, links, admin, family] = await Promise.all([
    listAccessibleStudents(supabase),
    supabase.from("student_guardians").select("student_id").eq("guardian_profile_id", userId),
    isAdmin(supabase),
    supabase.from("families").select("consent_status, consent_version, consent_at, weekly_email").eq("owner_user_id", userId).maybeSingle(),
  ]);
  if (links.error) throw links.error;
  const mine = new Set(links.data.map((l) => l.student_id));
  const children = students.filter((s) => mine.has(s.id));
  const usernames = new Map<string, string | null>();
  if (children.length > 0) {
    const { data } = await supabase.from("students").select("id, login_username").in("id", children.map((c) => c.id));
    for (const row of data ?? []) usernames.set(row.id, row.login_username);
  }

  const now = new Date();
  const reports = await Promise.all(children.map((child) => loadChildReport(supabase, child, now)));
  const consent = family.data?.consent_status ?? "pending";
  const consentCurrent = consent === "granted" && family.data?.consent_version === CONSENT_NOTICE_VERSION;

  return (
    <>
      <AppHeader showAdmin={admin} />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">Your children&apos;s progress</h1>
          <p className="text-slate-600">Time and activity are shown in India time. Time counts only while a lesson is open and in use.</p>
        </div>
        {family.data && !consentCurrent && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4">
            <p className="text-amber-900">
              {consent === "granted"
                ? "We've updated how we use children's data. Please review and give consent again."
                : "Please give parent consent. It's needed before your children get their own logins or you get weekly emails."}
            </p>
            <Link href="/parent/consent" className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
              Review and give consent
            </Link>
          </div>
        )}
        {children.length === 0 && (
          <p className="text-slate-600">
            No children are linked to your account yet.{" "}
            <Link href="/dashboard" className="text-brand-700 underline">
              Add a child
            </Link>
            .
          </p>
        )}
        {children.map((child, i) => (
          <ChildCard
            key={child.id}
            child={child}
            report={reports[i]}
            now={now}
            login={<ChildLogin child={child} username={usernames.get(child.id) ?? null} consentGranted={consent === "granted"} />}
          />
        ))}
        {family.data && (
          <FamilySettings
            consent={consent}
            consentAt={family.data.consent_at}
            weeklyEmail={family.data.weekly_email}
            emailReady={emailConfigured()}
          />
        )}
      </main>
    </>
  );
}

function ChildLogin({ child, username, consentGranted }: { child: StudentSummary; username: string | null; consentGranted: boolean }) {
  return (
    <details className="rounded-xl border border-slate-200 px-4 py-3">
      <summary className="cursor-pointer font-semibold">
        {child.displayName}&apos;s own login{" "}
        <span className="font-normal text-slate-500">· {child.hasOwnLogin ? `username: ${username ?? "set"}` : "none yet"}</span>
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        {child.hasOwnLogin ? (
          <>
            <p className="text-sm text-slate-600">
              {child.displayName} signs in on the SmartTutor sign-in page with the username <strong>{username}</strong> and
              their password. You keep seeing their progress here.
            </p>
            <ResetPasswordForm studentId={child.id} />
            <form action={removeChildLogin}>
              <input type="hidden" name="studentId" value={child.id} />
              <button type="submit" className="text-sm text-red-700 underline">
                Remove this login (progress is kept)
              </button>
            </form>
          </>
        ) : consentGranted ? (
          <>
            <p className="text-sm text-slate-600">
              Give {child.displayName} a username and password so they can sign in on their own device. No email is needed.
              Once they have a login, they learn from their own login and no longer from yours.
            </p>
            <CreateLoginForm studentId={child.id} childName={child.displayName} />
          </>
        ) : (
          <p className="text-sm text-slate-600">
            <Link href="/parent/consent" className="text-brand-700 underline">
              Give parent consent
            </Link>{" "}
            first, then you can create a login for {child.displayName}.
          </p>
        )}
      </div>
    </details>
  );
}

function FamilySettings({
  consent,
  consentAt,
  weeklyEmail,
  emailReady,
}: {
  consent: string;
  consentAt: string | null;
  weeklyEmail: boolean;
  emailReady: boolean;
}) {
  return (
    <section aria-labelledby="settings" className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 id="settings" className="text-xl font-bold">
        Emails and consent
      </h2>
      <div className="flex flex-col gap-3">
        <h3 className="font-semibold">Weekly summary email</h3>
        <p className="text-sm text-slate-600">
          Every Sunday morning we email you each child&apos;s time, pages finished and chapters worked on that week.
          {consent !== "granted" && " This starts once you give parent consent."}
          {!emailReady && " (Email sending is not switched on yet.)"}
        </p>
        <form action={setWeeklyEmail} className="flex items-center gap-3">
          <input type="hidden" name="weeklyEmail" value={weeklyEmail ? "" : "on"} />
          <span className="text-sm">
            Weekly email is <strong>{weeklyEmail ? "on" : "off"}</strong>.
          </span>
          <button type="submit" className="text-sm text-brand-700 underline">
            Turn {weeklyEmail ? "off" : "on"}
          </button>
        </form>
        {consent === "granted" && emailReady && <TestEmailButton />}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Parent consent</h3>
        {consent === "granted" ? (
          <>
            <p className="text-sm text-slate-600">
              You gave consent{consentAt ? ` on ${timeFmt.format(new Date(consentAt))}` : ""}.{" "}
              <Link href="/parent/consent" className="text-brand-700 underline">
                Read the notice
              </Link>
            </p>
            <form action={withdrawConsent}>
              <button type="submit" className="text-sm text-red-700 underline">
                Withdraw consent (deletes your children&apos;s own logins and stops weekly emails)
              </button>
            </form>
          </>
        ) : (
          <p className="text-sm text-slate-600">
            {consent === "withdrawn" ? "You withdrew consent." : "Not given yet."}{" "}
            <Link href="/parent/consent" className="text-brand-700 underline">
              Review and give consent
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

const dayLabel = new Intl.DateTimeFormat("en-IN", { timeZone: INDIA_TZ, weekday: "short" });
const dayLong = new Intl.DateTimeFormat("en-IN", { timeZone: INDIA_TZ, weekday: "long", day: "numeric", month: "short" });
const timeFmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: INDIA_TZ,
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});
// Noon India time on a YYYY-MM-DD day, so labels never slip a day.
const dayDate = (day: string) => new Date(`${day}T06:30:00Z`);

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-slate-50 px-4 py-3">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-xl font-semibold text-slate-900">{value}</dd>
    </div>
  );
}

function WeekChart({ days }: { days: ChildReport["week"]["days"] }) {
  const max = Math.max(...days.map((d) => d.seconds), 60);
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-sm font-medium text-slate-600">Minutes learning, last 7 days</figcaption>
      <ol className="flex h-28 items-end gap-2" aria-label="Minutes learning per day">
        {days.map((d) => {
          const mins = Math.round(d.seconds / 60);
          const label = `${dayLong.format(dayDate(d.day))}: ${formatDuration(d.seconds)}`;
          return (
            <li key={d.day} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1" title={label}>
              <span className="sr-only">{label}</span>
              <span aria-hidden className="text-xs text-slate-500 opacity-0 group-hover:opacity-100">
                {mins}
              </span>
              <span
                aria-hidden
                className="w-full max-w-10 rounded-t bg-brand-600"
                style={{ height: d.seconds > 0 ? `${Math.max(4, (d.seconds / max) * 80)}px` : "1px", opacity: d.seconds > 0 ? 1 : 0.3 }}
              />
              <span aria-hidden className="text-xs text-slate-500">
                {dayLabel.format(dayDate(d.day))}
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

function Bar({ done, total }: { done: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <span className="block h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden>
      <span className="block h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
    </span>
  );
}

function ChildCard({ child, report, now, login }: { child: StudentSummary; report: ChildReport; now: Date; login: React.ReactNode }) {
  const started = report.subjects.flatMap((s) => s.chapters).filter((c) => c.lastSeenAt || c.pagesDone > 0);
  return (
    <section
      aria-labelledby={`child-${child.id}`}
      className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`child-${child.id}`} className="text-xl font-bold">
          {child.displayName} <span className="font-normal text-slate-500">· Grade {child.gradeLevel}</span>
        </h2>
        <p className="text-sm text-slate-600">
          Last active: <span className="font-medium text-slate-900">{formatLastActive(report.lastActiveAt, now)}</span>
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Time this week" value={formatDuration(report.week.seconds)} />
        <Stat label="Pages done this week" value={String(report.week.pagesCompleted)} />
        <Stat label="Pages done in total" value={`${report.pagesDone} of ${report.pagesTotal}`} />
        <Stat label="Time in total" value={formatDuration(report.totalSeconds)} />
      </dl>

      <WeekChart days={report.week.days} />

      {report.subjects.length === 0 && (
        <p className="text-sm text-slate-600">No subjects are published for Grade {child.gradeLevel} yet.</p>
      )}
      {report.subjects.map((subject) => (
        <div key={subject.label} className="flex flex-col gap-3">
          <h3 className="font-semibold">{subject.label}</h3>
          {subject.chapters.length === 0 ? (
            <p className="text-sm text-slate-600">No chapters are published yet.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-slate-100 rounded-xl border border-slate-200">
              {subject.chapters.map((ch) => (
                <li key={ch.id}>
                  <details className="group">
                    <summary className="grid cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 hover:bg-slate-50 sm:grid-cols-[1fr_160px_90px_120px]">
                      <span className="font-medium">
                        <span className="text-slate-500">Ch {ch.chapterNumber}.</span> {ch.title}
                      </span>
                      <span className="flex flex-col gap-1 text-sm text-slate-600">
                        <Bar done={ch.pagesDone} total={ch.pagesTotal} />
                        {ch.pagesDone} of {ch.pagesTotal} pages
                      </span>
                      <span className="text-sm text-slate-600">{formatDuration(ch.seconds)}</span>
                      <span className="text-sm text-slate-500">{ch.lastSeenAt ? formatLastActive(ch.lastSeenAt, now) : "Not started"}</span>
                    </summary>
                    <table className="mx-4 mb-4 w-[calc(100%-2rem)] text-sm">
                      <thead className="text-left text-slate-500">
                        <tr>
                          <th className="py-1 font-medium">Section</th>
                          <th className="py-1 font-medium">Pages done</th>
                          <th className="py-1 font-medium">Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ch.sections.map((s) => (
                          <tr key={s.id} className="border-t border-slate-100">
                            <td className="py-1.5 pr-3">
                              {s.code} {s.title}
                            </td>
                            <td className="py-1.5 pr-3">
                              {s.pagesDone} of {s.pagesTotal}
                            </td>
                            <td className="py-1.5">{formatDuration(s.seconds)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      {report.recent.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Recent activity</h3>
          <ul className="flex flex-col gap-1 text-sm">
            {report.recent.map((r, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2">
                <span>
                  {r.completed ? "Finished" : "Opened"} <span className="font-medium">{r.pageTitle}</span>
                  <span className="text-slate-500"> · {r.chapterTitle}</span>
                </span>
                <span className="text-slate-500">{timeFmt.format(new Date(r.lastSeenAt))}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {started.length === 0 && <p className="text-sm text-slate-600">{child.displayName} hasn&apos;t opened a lesson yet.</p>}
      {login}
    </section>
  );
}
