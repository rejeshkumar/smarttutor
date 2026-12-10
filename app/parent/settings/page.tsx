import Link from "next/link";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { emailConfigured } from "@/lib/email/resend";
import { INDIA_TZ } from "@/lib/parent/report";
import type { StudentSummary } from "@/lib/students/active";
import { removeChildLogin, setWeeklyEmail, withdrawConsent } from "../actions";
import { loadParentContext } from "../context";
import { CreateLoginForm, ResetPasswordForm, TestEmailButton } from "../forms";
import { PlacesForm } from "../PlacesForm";
import { ParentTabs, SetupCard } from "../ui";

export default function ParentSettingsPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading settings…</p>}>
      <ParentSettings />
    </Suspense>
  );
}

async function ParentSettings() {
  const { supabase, admin, children, family, consent, consentCurrent } = await loadParentContext();
  const usernames = new Map<string, string | null>();
  const schools = new Map<string, string | null>();
  if (children.length > 0) {
    const { data } = await supabase.from("students").select("id, login_username, school").in("id", children.map((c) => c.id));
    for (const row of data ?? []) {
      usernames.set(row.id, row.login_username);
      schools.set(row.id, row.school);
    }
  }

  return (
    <>
      <AppHeader showAdmin={admin} />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
        <ParentTabs current="settings" />
        {family && !consentCurrent && <SetupCard again={consent === "granted"} hasChild={children.length > 0} />}
        {children.length > 0 && (
          <section aria-labelledby="logins" className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 id="logins" className="text-lg font-semibold">
              Children&apos;s own logins
            </h2>
            {children.map((child) => (
              <ChildLogin key={child.id} child={child} username={usernames.get(child.id) ?? null} consentGranted={consent === "granted"} />
            ))}
          </section>
        )}
        {family && (
          <section aria-labelledby="places" className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 id="places" className="text-lg font-semibold">
              Town and school
            </h2>
            <p className="text-sm text-slate-600">
              Optional. We use these only to count how many families and learners use SmartTutor in each town and school.
            </p>
            <PlacesForm
              city={family.city}
              childList={children.map((c) => ({ id: c.id, name: c.displayName, school: schools.get(c.id) ?? null }))}
            />
          </section>
        )}
        {family && (
          <FamilySettings consent={consent} consentAt={family.consent_at} weeklyEmail={family.weekly_email} emailReady={emailConfigured()} />
        )}
        <p className="text-sm text-slate-500">Times are shown in India time. Learning time counts only while a lesson is open and in use.</p>
      </main>
    </>
  );
}

const timeFmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: INDIA_TZ,
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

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
      <h2 id="settings" className="text-lg font-semibold">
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

