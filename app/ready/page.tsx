import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { BandChip, ChapterRow, ScoreRing, TaskRow } from "@/components/ready/ReadyBits";
import { Icon } from "@/components/ui/Icon";
import { isAdmin } from "@/lib/admin/auth";
import { loadReadiness, type Readiness } from "@/lib/ready/load";
import { dateLabel, dayLabel, planWeeks, type PlanDay } from "@/lib/ready/plan";
import { bandFor, BAND_LABEL } from "@/lib/ready/score";
import { getActiveStudent, isLearnerAccount, listAccessibleStudents } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";
import { ExamDateForm } from "./ExamDateForm";

type SearchParams = Promise<{ child?: string }>;

export default function ReadyPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading…</p>}>
      <Ready searchParams={searchParams} />
    </Suspense>
  );
}

async function Ready({ searchParams }: { searchParams: SearchParams }) {
  await io(); // the plan starts today
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const [{ child: picked }, students, active, admin, learner] = await Promise.all([
    searchParams,
    listAccessibleStudents(supabase),
    getActiveStudent(supabase),
    isAdmin(supabase),
    isLearnerAccount(supabase),
  ]);
  // A parent opens a child's plan from the Parent view; a learner sees their own.
  const fromParent = Boolean(picked && !learner);
  const student = (picked && students.find((s) => s.id === picked)) || active || students[0];
  if (!student) redirect("/dashboard");

  const ready = await loadReadiness(supabase, student, new Date());
  const header = <AppHeader studentName={active?.displayName} showAdmin={admin} showParent={!learner} tab={active && !fromParent ? "practise" : undefined} />;
  const back = fromParent ? { href: `/parent?child=${student.id}`, label: "Parent view" } : { href: "/practise", label: "Practise" };

  return (
    <>
      {header}
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:py-10">
        <Link href={back.href} className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-slate-600 hover:text-slate-900">
          <Icon name="chevronLeft" className="h-4 w-4" /> {back.label}
        </Link>
        {!ready ? (
          <p className="text-slate-600">The board-ready score couldn&apos;t load. Try again in a moment.</p>
        ) : ready.subjects.length === 0 ? (
          <p className="text-slate-600">No subjects are published for Grade {student.gradeLevel} yet.</p>
        ) : (
          <ReadyView ready={ready} studentId={student.id} name={student.displayName} you={!fromParent} />
        )}
      </main>
    </>
  );
}

function ReadyView({ ready, studentId, name, you }: { ready: Readiness; studentId: string; name: string; you: boolean }) {
  const { subjects, overall, plan, today } = ready;
  const band = bandFor(overall, subjects.some((s) => s.band !== "not_started"));
  const chapters = subjects.flatMap((s) => s.chapters);
  const readyCount = chapters.filter((c) => c.band === "ready").length;
  const todayPlan = plan.days.find((d) => d.day === today);
  // The next few days with something on them; light days in between are left out.
  const upcoming = plan.days.filter((d) => d.day > today && (d.tasks.length || d.revision.length || d.exams.length)).slice(0, 5);
  const weeks = planWeeks(plan);

  return (
    <>
      <section className="flex flex-wrap items-center gap-6 rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-sky-50 p-6">
        <ScoreRing score={overall} band={band} size={128} label="Board-ready score" />
        <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-2">
          <p className="text-sm font-semibold text-emerald-800">{you ? "Your board-ready score" : `${name}'s board-ready score`}</p>
          <h1 className="text-2xl font-bold text-slate-900">{BAND_LABEL[band]}</h1>
          <p className="text-slate-700">
            {readyCount} of {chapters.length} chapters board ready. {you ? "Each step in your plan raises it." : "Each step in the plan raises it."}
          </p>
        </div>
      </section>

      <section aria-labelledby="exams" className="flex flex-col gap-2">
        <h2 id="exams" className="text-lg font-semibold">
          Exam countdown
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {plan.exams.map((e) => {
            const s = subjects.find((x) => x.id === e.subjectId)!;
            return (
              <li key={e.subjectId} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-slate-900">{e.subject}</span>
                  <span className="text-sm font-semibold text-slate-700">
                    {s.score} <span className="font-normal text-slate-500">of 100</span>
                  </span>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {e.daysLeft > 1 ? `${e.daysLeft} days` : e.daysLeft === 1 ? "Tomorrow" : e.daysLeft === 0 ? "Today" : "Done"}
                </p>
                <p className="text-sm text-slate-600">
                  {e.daysLeft < 0 ? "Exam date passed. Set the next one." : dateLabel(e.date)}
                  {e.source === "cbse" && e.daysLeft >= 0 && " · CBSE date sheet"}
                  {e.source === "guess" && " · our guess"}
                </p>
                <ExamDateForm studentId={studentId} subjectId={e.subjectId} subject={e.subject} date={e.date} source={e.source} />
              </li>
            );
          })}
        </ul>
      </section>

      {plan.days.length > 0 && (
        <section aria-labelledby="today" className="flex flex-col gap-2">
          <h2 id="today" className="text-lg font-semibold">
            {you ? "Today's plan" : "Today's plan for " + name}
          </h2>
          <div className="rounded-2xl border border-slate-200 bg-white p-2">
            {todayPlan ? <DayBody d={todayPlan} you={you} /> : <p className="p-3 text-slate-600">Nothing planned today.</p>}
          </div>
          {plan.overflow > 0 && (
            <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
              {plan.overflow} step{plan.overflow === 1 ? "" : "s"} won&apos;t fit before the exam at 3 a day, so the plan starts
              with the chapters that need it most.
            </p>
          )}
        </section>
      )}

      {upcoming.length > 0 && (
        <section aria-labelledby="next-days" className="flex flex-col gap-2">
          <h2 id="next-days" className="text-lg font-semibold">
            Coming up
          </h2>
          <ol className="flex flex-col divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {upcoming.map((d) => (
              <li key={d.day} className="flex flex-col gap-1 p-2 sm:flex-row sm:items-start">
                <span className="w-28 shrink-0 px-3 pt-2.5 text-sm font-semibold text-slate-500">{dayLabel(d.day, today)}</span>
                <div className="min-w-0 flex-1">
                  <DayBody d={d} you={you} linked={false} />
                </div>
              </li>
            ))}
          </ol>
          {weeks.length > 1 && (
            <details className="rounded-2xl border border-slate-200 bg-white p-4">
              <summary className="min-h-11 content-center cursor-pointer font-medium text-brand-700">See the whole plan, week by week</summary>
              <ol className="mt-3 flex flex-col gap-3 text-sm">
                {weeks.map((w) => (
                  <li key={w.start} className="flex flex-col gap-0.5">
                    <span className="font-semibold text-slate-900">Week of {dayLabel(w.start)}</span>
                    <span className="text-slate-600">
                      {[
                        w.chapters.length ? w.chapters.join(", ") : null,
                        w.revision.length ? `Full revision: ${w.revision.join(", ")}` : null,
                        w.exams.length ? `Exam: ${w.exams.join(", ")}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Free: keep your streak going with the daily challenge"}
                    </span>
                  </li>
                ))}
              </ol>
            </details>
          )}
        </section>
      )}

      {subjects.map((s) => (
        <section key={s.id} aria-labelledby={`sub-${s.id}`} className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id={`sub-${s.id}`} className="text-lg font-semibold">
              {s.name}, chapter by chapter
            </h2>
            <span className="flex items-center gap-2 text-sm text-slate-600">
              {s.score} of 100 <BandChip band={s.band} />
            </span>
          </div>
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {s.chapters.map((c) => (
              <ChapterRow key={c.id} c={c} linked={you} />
            ))}
          </ul>
        </section>
      ))}

      <details className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 ring-1 ring-slate-200">
        <summary className="min-h-11 content-center cursor-pointer font-medium text-slate-900">How the score works</summary>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">
          <li>Chapter test counts most (60%), then quick checks (30%) and pages read (10%).</li>
          <li>Without a chapter test a chapter stops at 70. 85 and above is board ready.</li>
          <li>A chapter not touched for 3 weeks slowly drops, so it comes back for revision.</li>
          <li>
            {subjects.some((x) => x.weighted)
              ? "Chapters that carried more marks in past board papers count more."
              : "Once past board papers are added, chapters that carry more marks will count more."}
          </li>
          <li>The plan updates itself: finished steps drop out and a missed day moves the rest along.</li>
        </ul>
      </details>
    </>
  );
}

function DayBody({ d, you, linked = true }: { d: PlanDay; you: boolean; linked?: boolean }) {
  if (d.exams.length) {
    return (
      <p className="flex items-center gap-2 p-3 font-semibold text-emerald-800">
        <Icon name="trophy" className="h-5 w-5" /> {d.exams.join(" and ")} exam. {you ? "You've got this!" : "Wish them luck!"}
      </p>
    );
  }
  return (
    <div className="flex flex-col">
      {d.revision.map((r) => (
        <p key={r} className="flex items-center gap-3 px-3 py-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            <Icon name="repeat" className="h-5 w-5" />
          </span>
          <span className="flex flex-col">
            <span className="font-semibold text-slate-900">Full revision: {r}</span>
            <span className="text-sm text-slate-600">Key words of every chapter, then retake your weakest test</span>
          </span>
        </p>
      ))}
      {d.tasks.map((t) => (
        <TaskRow key={`${t.chapterId}-${t.step.kind}`} task={t} linked={linked && you} />
      ))}
      {d.tasks.length === 0 && d.revision.length === 0 && (
        <p className="px-3 py-2.5 text-slate-600">Light day. Keep your streak going with the daily challenge.</p>
      )}
    </div>
  );
}
