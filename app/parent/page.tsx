import Link from "next/link";
import { io } from "next/cache";
import { featureRule } from "@/lib/billing/access";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { ParentPapers } from "@/components/papers/ParentPapers";
import { loadChildReport, loadExamAttempts, loadQuizAttempts, type ExamAttemptRow } from "@/lib/parent/load";
import { buildQuizReport, type QuizReport } from "@/lib/parent/quiz";
import { type ChildReport, formatDuration, formatLastActive } from "@/lib/parent/report";
import { chaptersInProgress, weekDetail, weekHeadline } from "@/lib/parent/summary";
import { talkingPoints, weekChange } from "@/lib/parent/talk";
import { ParentReady } from "@/components/ready/ParentReady";
import { loadReadiness, type Readiness } from "@/lib/ready/load";
import type { StudentSummary } from "@/lib/students/active";
import { loadParentContext } from "./context";
import { PinPrompt } from "./pin-ui";
import { ChapterTests, ParentTabs, ProgressBar, QuickChecks, SetupCard, TalkPoints, WeekStrip } from "./ui";

type SearchParams = Promise<{ child?: string }>;

export default function ParentPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading progress…</p>}>
      <ParentProgress searchParams={searchParams} />
    </Suspense>
  );
}

async function ParentProgress({ searchParams }: { searchParams: SearchParams }) {
  await io(); // "last active", this week and the revision plan depend on the current time
  const { child: picked } = await searchParams;
  const ctx = await loadParentContext(picked ? `/parent?child=${picked}` : "/parent");
  const { supabase, gate, admin, children, family, consent, consentCurrent } = ctx;
  const child = children.find((c) => c.id === picked) ?? children[0];
  const now = new Date();
  const [report, attempts, tests, ready, papers] = child
    ? await Promise.all([
        loadChildReport(supabase, child, now),
        loadQuizAttempts(supabase, [child.id]).catch((error: unknown) => {
          console.error("parent view: quick-check scores failed to load", error);
          return [];
        }),
        loadExamAttempts(supabase, [child.id]).catch((error: unknown) => {
          console.error("parent view: chapter tests failed to load", error);
          return [];
        }),
        loadReadiness(supabase, child, now),
        supabase
          .from("board_style_papers")
          .select("id, title, total_marks, created_at, submitted_at, score")
          .eq("student_id", child.id)
          .order("created_at", { ascending: false })
          .limit(5)
          .then(({ data }) => (data ?? []).map((p) => ({ ...p, score: p.score === null ? null : Number(p.score) }))),
      ])
    : [null, [], [], null, []];
  const quiz = report ? buildQuizReport(report, attempts) : null;
  // Scores and "Talk with your child tonight" are parent extras: paid-only when switched on.
  const extrasRule = await featureRule(supabase, "parent_extras");
  const extrasLocked = extrasRule.mode === "paid" && family?.plan !== "paid";

  return (
    <>
      <AppHeader showAdmin={admin} />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
        <ParentTabs current="progress" locks={gate.hasPin} />
        {family && !consentCurrent && <SetupCard again={consent === "granted"} hasChild={children.length > 0} />}
        {family && consentCurrent && <PinPrompt gate={gate} />}

        {children.length === 0 ? (
          <p className="text-slate-600">
            No children are linked to your account yet.{" "}
            <Link href="/dashboard" className="text-brand-700 underline">
              Add a child
            </Link>
            .
          </p>
        ) : (
          <ChildPicker kids={children} selected={child.id} />
        )}

        {child && report && quiz && <ChildProgress child={child} report={report} quiz={quiz} tests={tests} ready={ready} now={now} extrasLocked={extrasLocked} />}
        {child && (child.gradeLevel === "9" || child.gradeLevel === "10") && (
          <ParentPapers childId={child.id} childName={child.displayName} papers={papers} />
        )}

        {family && (
          <p className="text-sm text-slate-600">
            {consent !== "granted"
              ? "The weekly email starts once you give parent consent."
              : family.weekly_email
                ? "Weekly email is on, every Sunday morning."
                : "Weekly email is off."}{" "}
            <Link href="/parent/settings" className="text-brand-700 underline">
              Change in Settings
            </Link>
          </p>
        )}
      </main>
    </>
  );
}

function ChildPicker({ kids, selected }: { kids: StudentSummary[]; selected: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {kids.map((c) => (
        <Link
          key={c.id}
          href={`/parent?child=${c.id}`}
          aria-current={c.id === selected ? "true" : undefined}
          className={`flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${
            c.id === selected ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
          }`}
        >
          {c.displayName} · Grade {c.gradeLevel}
        </Link>
      ))}
      <Link href="/dashboard" className="flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-4 text-sm text-slate-700 hover:border-slate-400">
        + Add a child
      </Link>
    </div>
  );
}

function ChildProgress({
  child,
  report,
  quiz,
  tests,
  ready,
  now,
  extrasLocked,
}: {
  child: StudentSummary;
  report: ChildReport;
  quiz: QuizReport;
  tests: ExamAttemptRow[];
  ready: Readiness | null;
  now: Date;
  extrasLocked: boolean;
}) {
  const inProgress = chaptersInProgress(report);
  const detail = weekDetail(report);
  const lastActive = formatLastActive(report.lastActiveAt, now);
  const learningNow = lastActive === "just now";
  const change = report.week.previousSeconds == null ? null : weekChange(report.week.seconds, report.week.previousSeconds);
  return (
    <>
      <section
        aria-label={`${child.displayName} this week`}
        className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7"
      >
        <div className="flex min-w-0 flex-[1_1_18rem] flex-col gap-2">
          <p className={`text-sm font-semibold ${learningNow ? "text-green-700" : "text-slate-500"}`}>
            {learningNow ? "Learning now" : report.lastActiveAt ? `Last active ${lastActive}` : "Not started yet"}
          </p>
          <h1 className="text-2xl leading-snug font-bold text-slate-900 sm:text-[1.75rem]">{weekHeadline(child.displayName, report)}</h1>
          {detail && <p className="text-slate-600">{detail}</p>}
          {change && (
            <p className={`self-start rounded-full px-3 py-1 text-sm font-semibold ${change.up ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
              {change.text}
            </p>
          )}
        </div>
        <WeekStrip days={report.week.days} />
      </section>

      {!extrasLocked && <TalkPoints name={child.displayName} points={talkingPoints(quiz, report)} />}

      {inProgress.length > 0 && (
        <section aria-labelledby="working-on" className="flex flex-col gap-3">
          <h2 id="working-on" className="text-lg font-semibold">
            Working on now
          </h2>
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {inProgress.slice(0, 3).map((ch) => (
              <li key={ch.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
                <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-1">
                  <span className="font-semibold">
                    Ch {ch.chapterNumber}. {ch.title}
                  </span>
                  <span className="text-sm text-slate-500">
                    Last opened {formatLastActive(ch.lastSeenAt, now)} · {formatDuration(ch.seconds)} spent
                    {!extrasLocked &&
                      quiz.byChapter[ch.id] &&
                      ` · ${quiz.byChapter[ch.id].passed} of ${quiz.byChapter[ch.id].tried} quick checks passed`}
                  </span>
                </div>
                <div className="flex w-full flex-col gap-1.5 sm:w-44">
                  <ProgressBar done={ch.pagesDone} total={ch.pagesTotal} label={`Ch ${ch.chapterNumber} pages done`} />
                  <span className="text-sm text-slate-700">
                    {ch.pagesDone} of {ch.pagesTotal} pages
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {extrasLocked ? (
        <p className="rounded-2xl bg-brand-50 p-4 text-sm text-slate-700 ring-1 ring-brand-100">
          The board-ready score and revision plan, quick check and test scores, and ideas for what to talk about tonight, are part of the SmartTutor plan.{" "}
          <Link href="/pricing" className="font-semibold text-brand-700 underline">
            See the plan
          </Link>
        </p>
      ) : (
        <>
          {ready && ready.subjects.length > 0 && <ParentReady ready={ready} childId={child.id} name={child.displayName} />}
          <ChapterTests tests={tests} now={now} />
          <QuickChecks quiz={quiz} now={now} />
        </>
      )}

      {report.subjects.length === 0 && (
        <p className="text-sm text-slate-600">No subjects are published for Grade {child.gradeLevel} yet.</p>
      )}
      {report.subjects.map((subject) => {
        const done = subject.chapters.reduce((n, c) => n + c.pagesDone, 0);
        const total = subject.chapters.reduce((n, c) => n + c.pagesTotal, 0);
        const seconds = subject.chapters.reduce((n, c) => n + c.seconds, 0);
        return (
          <section key={subject.label} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">{subject.label}, whole book</h2>
              <span className="text-sm text-slate-600">
                {done} of {total} pages · {formatDuration(seconds)} in total
              </span>
            </div>
            <ProgressBar done={done} total={total} label={`${subject.label} pages done`} />
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer items-center font-medium text-brand-700">{subject.chapters.length === 1 ? "See the chapter" : `See all ${subject.chapters.length} chapters`}</summary>
              <ul className="mt-3 flex flex-col divide-y divide-slate-100 text-sm">
                {subject.chapters.map((ch) => (
                  <li key={ch.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                    <span className="min-w-0 flex-[1_1_14rem]">
                      <span className="text-slate-500">Ch {ch.chapterNumber}.</span> {ch.title}
                    </span>
                    <span className="text-slate-600">
                      {ch.pagesDone > 0 || ch.lastSeenAt ? `${ch.pagesDone} of ${ch.pagesTotal} pages` : "Not started"}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </section>
        );
      })}
    </>
  );
}
