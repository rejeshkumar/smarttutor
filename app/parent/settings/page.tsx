import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { approveFriend, removeFriend } from "@/app/friends/actions";
import { FriendsModeForm } from "@/components/friends/forms";
import { emailConfigured } from "@/lib/email/resend";
import { loadParentFriends, type ParentFriends } from "@/lib/friends/load";
import { INDIA_TZ } from "@/lib/parent/report";
import type { StudentSummary } from "@/lib/students/active";
import { removeChildLogin, setWeeklyEmail, withdrawConsent } from "../actions";
import { loadParentContext } from "../context";
import { CreateLoginForm, ResetPasswordForm, TestEmailButton } from "../forms";
import { PlacesForm } from "../PlacesForm";
import { PinSettings } from "../pin-ui";
import { ParentTabs, SetupCard } from "../ui";

export default function ParentSettingsPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading settings…</p>}>
      <ParentSettings />
    </Suspense>
  );
}

async function ParentSettings() {
  await io(); // sign-in checks depend on the current time
  const { supabase, gate, admin, children, family, consent, consentCurrent } = await loadParentContext("/parent/settings");
  const friends = family && children.length > 0 ? await loadParentFriends(supabase) : null;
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
        <ParentTabs current="settings" locks={gate.hasPin} />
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
        {family && <PinSettings gate={gate} />}
        {friends && <FriendsSettings f={friends} />}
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

const FRIEND_STATUS: Record<ParentFriends["children"][number]["friends"][number]["status"], string> = {
  friends: "Friends",
  needs_you: "Waiting for your okay",
  waiting_friend: "Waiting for the friend to accept",
  asked_your_child: "Asked your child; waiting for them to answer",
  waiting_their_parent: "Waiting for the other parent",
};

function FriendsSettings({ f }: { f: ParentFriends }) {
  const waiting = f.children.reduce((n, c) => n + c.friends.filter((x) => x.status === "needs_you").length, 0);
  return (
    <section id="friends" aria-labelledby="friends-title" className="flex scroll-mt-20 flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 id="friends-title" className="text-lg font-semibold">
        Friends and weekly league {waiting > 0 && <span className="ml-1 inline-block whitespace-nowrap rounded-full bg-rose-500 px-2 py-0.5 align-middle text-xs font-bold text-white">{waiting} to okay</span>}
      </h2>
      <p className="text-sm text-slate-600">
        Children can add classmates with a private friend code, team up in squads with a weekly goal, and see a weekly
        league ranked on effort. Friends see only your child&apos;s first name, class, level and weekly points. There is no
        chat: only four fixed cheers like &ldquo;Keep going&rdquo;.
      </p>
      {!f.consent && (
        <p className="text-sm text-slate-600">
          <Link href="/parent/consent" className="text-brand-700 underline">
            Give parent consent
          </Link>{" "}
          first, then you can turn on Friends.
        </p>
      )}
      <FriendsModeForm mode={f.mode} consent={f.consent} />
      {f.mode !== "off" &&
        f.children.map((c) => (
          <div key={c.studentId} className="flex flex-col gap-2 rounded-xl border border-slate-200 px-4 py-3">
            <h3 className="font-semibold">{c.name}&apos;s friends</h3>
            {c.friends.length === 0 ? (
              <p className="text-sm text-slate-500">No friends yet.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-slate-100">
                {c.friends.map((x) => (
                  <li key={x.friendshipId} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                    <span className="min-w-0 flex-1">
                      <strong>{x.name}</strong> · Class {x.grade}{" "}
                      <span className={x.status === "needs_you" ? "font-semibold text-rose-700" : "text-slate-500"}>
                        · {FRIEND_STATUS[x.status] ?? x.status}
                      </span>
                    </span>
                    {x.status === "needs_you" && (
                      <form action={approveFriend}>
                        <input type="hidden" name="friendshipId" value={x.friendshipId} />
                        <button className="min-h-11 rounded-lg bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700">Okay</button>
                      </form>
                    )}
                    <form action={removeFriend}>
                      <input type="hidden" name="friendshipId" value={x.friendshipId} />
                      <button className="min-h-11 px-1 text-red-700 underline">{x.status === "friends" ? "Remove" : x.status === "needs_you" ? "Decline" : "Cancel"}</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            {c.squads.length > 0 && (
              <p className="text-sm text-slate-600">
                Squads: {c.squads.map((s) => `${s.name} (${s.members} members, ${s.goalDays} days a week)`).join(", ")}
              </p>
            )}
          </div>
        ))}
    </section>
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
      <summary className="min-h-11 cursor-pointer content-center font-semibold">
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
              <button type="submit" className="min-h-11 text-sm text-red-700 underline">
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
          <button type="submit" className="min-h-11 text-sm text-brand-700 underline">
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
              <button type="submit" className="min-h-11 text-sm text-red-700 underline">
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

