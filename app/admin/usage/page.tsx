import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { isFullAdmin } from "@/lib/admin/auth";
import {
  formatMinutes,
  parseRange,
  periodChange,
  rate,
  shortDay,
  sumOf,
  signInPlaceLabel,
  type Usage,
  type UsageDay,
  type UsagePlaces,
  USAGE_RANGES,
} from "@/lib/admin/usage";
import { createServerSupabase } from "@/lib/supabase/server";
import { NoUsageAccess } from "./ui";

export default function UsagePage({ searchParams }: PageProps<"/admin/usage">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading usage…</p>}>
      <UsageView searchParams={searchParams} />
    </Suspense>
  );
}

async function UsageView({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login?next=/admin/usage");
  if (!(await isFullAdmin(supabase))) return <NoUsageAccess />;

  const range = parseRange((await searchParams).range);
  await io();
  // Twice the range, so each number can be compared with the period before it.
  const [{ data, error }, placesResult] = await Promise.all([
    supabase.rpc("admin_usage", { p_days: range * 2 }),
    supabase.rpc("admin_usage_places", { p_days: range }),
  ]);
  if (error) throw error;
  // The places section is optional: the page still works before its migration is applied.
  const places = placesResult.error ? null : (placesResult.data as unknown as UsagePlaces);
  const usage = data as unknown as Usage;
  const days = usage.daily.slice(-range);
  const before = usage.daily.slice(0, -range);
  const t = usage.totals;

  const kpi = (key: Exclude<keyof UsageDay, "day">) => ({
    now: sumOf(days, key),
    change: periodChange(sumOf(days, key), sumOf(before, key)),
  });
  const signups = kpi("signups");
  const logins = kpi("logins");
  const pages = kpi("pages_finished");
  const time = kpi("learning_seconds");
  const quizTaken = sumOf(days, "quiz_taken");
  const quizPassed = sumOf(days, "quiz_passed");
  const quizRateBefore = rate(sumOf(before, "quiz_passed"), sumOf(before, "quiz_taken"));
  const consentFamilies = t.consent_granted + t.consent_pending + t.consent_withdrawn;
  const period = `last ${range} days`;
  // Sign-ins are only counted from when counting began, so don't compare with days before that.
  const loginsPartial = usage.logins_since !== null && usage.logins_since > usage.daily[0].day;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">Usage</h1>
          <p className="text-slate-600">
            How many people signed up, came back and learned. Days are India time; today is {shortDay(usage.today)}.
          </p>
        </div>
        <nav aria-label="Time range" className="flex gap-1">
          {USAGE_RANGES.map((r) => (
            <Link
              key={r}
              href={`/admin/usage?range=${r}`}
              aria-current={r === range ? "page" : undefined}
              className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-semibold ${
                r === range
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              {r} days
            </Link>
          ))}
        </nav>
      </div>

      <section aria-labelledby="totals" className="flex flex-col gap-3">
        <h2 id="totals" className="text-lg font-bold">
          All time
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile label="Parent accounts" value={t.parent_accounts} note={`${t.never_signed_in} never signed in`} />
          <Tile label="Learners" value={t.learners} note={`${t.learners_started} started a lesson · ${t.child_logins} own logins`} />
          <Tile label="Pages finished" value={t.pages_finished} note={`${formatMinutes(t.learning_seconds)} learning in all`} />
          <Tile
            label="Parent consent"
            value={t.consent_granted}
            note={`of ${consentFamilies} families · ${t.consent_pending} pending${
              t.consent_withdrawn ? ` · ${t.consent_withdrawn} withdrawn` : ""
            }`}
          />
        </div>
      </section>

      <section aria-labelledby="active" className="flex flex-col gap-3">
        <h2 id="active" className="text-lg font-bold">
          Active
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile label="Learners today" value={t.active_today} note="learned for any time today" />
          <Tile label="Learners, last 7 days" value={t.active_7d} note={`of ${t.learners} learners`} />
          <Tile label="Learners, last 30 days" value={t.active_30d} note={`of ${t.learners} learners`} />
          <Tile label="Signed in, last 7 days" value={t.signed_in_7d} note={`${t.signed_in_30d} in the last 30 days`} />
        </div>
      </section>

      {places && <Places places={places} period={period} />}

      <section aria-labelledby="trend" className="flex flex-col gap-3">
        <h2 id="trend" className="text-lg font-bold">
          Day by day, {period}
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Trend title="Sign-ups" total={`${signups.now}`} change={signups.change} days={days} pick={(d) => d.signups}
            unit={(n) => `${n} new ${n === 1 ? "account" : "accounts"}`} />
          <Trend
            title="Logins"
            total={`${logins.now}`}
            change={loginsPartial ? `counted since ${shortDay(usage.logins_since!)}` : logins.change}
            days={days}
            pick={(d) => d.logins}
            unit={(n, d) => `${n} ${n === 1 ? "login" : "logins"} by ${d.login_users} ${d.login_users === 1 ? "person" : "people"}`}
            empty={usage.logins_since ? undefined : "No sign-ins counted yet. They're counted from now on."}
          />
          <Trend title="Active learners" total={`${Math.max(0, ...days.map((d) => d.active_learners))} max`} change={null}
            days={days} pick={(d) => d.active_learners}
            unit={(n) => `${n} ${n === 1 ? "learner" : "learners"} learned`} />
          <Trend title="Learning time" total={formatMinutes(time.now)} change={time.change} days={days}
            pick={(d) => d.learning_seconds} unit={(n) => formatMinutes(n)} />
          <Trend title="Pages finished" total={`${pages.now}`} change={pages.change} days={days} pick={(d) => d.pages_finished}
            unit={(n) => `${n} ${n === 1 ? "page" : "pages"}`} />
          <Trend
            title="Quick checks"
            total={`${quizTaken} taken · ${rate(quizPassed, quizTaken)} passed`}
            change={quizRateBefore === "—" ? null : `${quizRateBefore} passed before`}
            days={days}
            pick={(d) => d.quiz_taken}
            unit={(n, d) => `${n} taken, ${d.quiz_passed} passed`}
          />
        </div>
      </section>

      <details className="rounded-xl border border-slate-200 bg-white">
        <summary className="cursor-pointer px-5 py-3 font-semibold text-slate-800">Show the numbers as a table</summary>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-[13px] text-slate-500">
              <tr>
                {["Day", "Sign-ups", "Child logins", "Logins", "Active learners", "Learning", "Pages", "Quick checks", "Consents"].map(
                  (h) => (
                    <th key={h} className="px-3 py-2 font-semibold first:pl-5">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.day} className="border-t border-slate-100 tabular-nums text-slate-700">
                  <td className="px-3 py-2 pl-5">{shortDay(d.day)}</td>
                  <td className="px-3 py-2">{d.signups}</td>
                  <td className="px-3 py-2">{d.child_logins}</td>
                  <td className="px-3 py-2">{usage.logins_since && d.day >= usage.logins_since ? d.logins : "—"}</td>
                  <td className="px-3 py-2">{d.active_learners}</td>
                  <td className="px-3 py-2">{formatMinutes(d.learning_seconds)}</td>
                  <td className="px-3 py-2">{d.pages_finished}</td>
                  <td className="px-3 py-2">
                    {d.quiz_taken ? `${d.quiz_passed} of ${d.quiz_taken} passed` : "0"}
                  </td>
                  <td className="px-3 py-2">{d.consents}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <p className="text-sm text-slate-500">
        Parent accounts include admin and staff accounts. A learner is active on a day when they spent any time on a
        lesson page. Logins count every sign-in, including children&apos;s own logins
        {usage.logins_since ? `, from ${shortDay(usage.logins_since)}` : ""}. Changes compare with the {range} days before.
      </p>
    </>
  );
}

function Places({ places, period }: { places: UsagePlaces; period: string }) {
  const n = (v: number) => v.toLocaleString("en-IN");
  return (
    <section aria-labelledby="places" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="places" className="text-lg font-bold">
          Where
        </h2>
        <p className="text-sm text-slate-600">
          Town and school are what parents typed (optional). Active means learned in the {period}.
        </p>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <PlaceTable
          title="By town or city"
          head={["City", "Families", "Learners", "Active"]}
          rows={places.cities.map((c) => [c.city ?? "Not given", n(c.families), n(c.learners), n(c.active)])}
          empty="No families yet."
        />
        <PlaceTable
          title="By school"
          head={["School", "Learners", "Active"]}
          rows={places.schools.map((s) => [
            s.school ? (
              <span>
                {s.school}
                {s.city && <span className="block text-[12px] text-slate-500">{s.city}</span>}
              </span>
            ) : (
              "Not given"
            ),
            n(s.learners),
            n(s.active),
          ])}
          empty="No learners yet."
        />
        <PlaceTable
          title={`Sign-ins by place, ${period}`}
          head={["Place", "Logins", "People"]}
          rows={places.sign_in_places.map((p) => [signInPlaceLabel(p), n(p.logins), n(p.people)])}
          empty="No sign-ins in this period."
          note={
            places.places_since
              ? `From the internet connection, so a phone network can show a nearby big city. Noted since ${shortDay(places.places_since)}.`
              : "From the internet connection. Noted from now on, so older sign-ins show as not known."
          }
        />
      </div>
    </section>
  );
}

function PlaceTable({
  title,
  head,
  rows,
  empty,
  note,
}: {
  title: string;
  head: string[];
  rows: ReactNode[][];
  empty: string;
  note?: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="font-semibold text-slate-800">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">{empty}</p>
      ) : (
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[13px] text-slate-500">
              <tr>
                {head.map((h, i) => (
                  <th key={h} className={`py-1.5 font-semibold ${i ? "pl-3 text-right" : ""}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-slate-100 text-slate-700">
                  {r.map((cell, j) => (
                    <td key={j} className={`py-1.5 ${j ? "pl-3 text-right tabular-nums" : ""}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {note && <p className="text-[12px] text-slate-500">{note}</p>}
    </div>
  );
}

function Tile({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-[13px] font-semibold text-slate-500">{label}</div>
      <div className="text-3xl font-bold tabular-nums text-slate-900">{value.toLocaleString("en-IN")}</div>
      <div className="text-[13px] text-slate-500">{note}</div>
    </div>
  );
}

function Trend({
  title,
  total,
  change,
  days,
  pick,
  unit,
  empty,
}: {
  title: string;
  total: string;
  change: string | null;
  days: UsageDay[];
  pick: (d: UsageDay) => number;
  unit: (n: number, d: UsageDay) => string;
  empty?: string;
}) {
  const values = days.map(pick);
  const max = Math.max(1, ...values);
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-semibold text-slate-800">{title}</h3>
        <div className="text-right">
          <span className="font-bold tabular-nums text-slate-900">{total}</span>
          {change && <div className="text-[12px] text-slate-500">{change}</div>}
        </div>
      </div>
      {empty ? (
        <p className="flex h-24 items-center text-sm text-slate-500">{empty}</p>
      ) : (
        <div>
          <div className="flex h-24 items-end gap-[2px] border-b border-slate-200" role="img"
            aria-label={`${title} per day. The table below has the numbers.`}>
            {days.map((d, i) => (
              <div key={d.day} className="group relative flex h-full flex-1 items-end hover:bg-slate-50" title={`${shortDay(d.day)}: ${unit(values[i], d)}`}>
                <div
                  className="w-full rounded-t-[4px] bg-brand-600 group-hover:bg-brand-700"
                  style={{ height: values[i] ? `${Math.max(4, (values[i] / max) * 100)}%` : 0 }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[12px] text-slate-500">
            <span>{shortDay(days[0].day)}</span>
            <span>{shortDay(days[days.length - 1].day)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
