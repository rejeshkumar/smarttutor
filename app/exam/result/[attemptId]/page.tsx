import Link from "next/link";
import { ShareButton } from "@/components/motivation/ShareButton";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { MarkAgain } from "@/components/exam/MarkAgain";
import { McqReview, WrittenReview } from "@/components/exam/Review";
import { AppHeader } from "@/components/layout/AppHeader";
import { Icon } from "@/components/ui/Icon";
import {
  formatMarks,
  gradeBand,
  parseMarking,
  paperSections,
  percent,
  type PaperQuestion,
} from "@/lib/exam/paper";
import { parseAnswerPhotos, signedPhotoUrls } from "@/lib/exam/photos";
import { isLearnerAccount } from "@/lib/students/active";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

// "Mark again" runs the AI marking in this request.
export const maxDuration = 120;


export default function ExamResultPage({ params }: PageProps<"/exam/result/[attemptId]">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading your result…</p>}>
      <Result params={params} />
    </Suspense>
  );
}

type AnswerKey = {
  questions: PaperQuestion[];
  mcq: Record<string, { correct_option: number; explanation: string | null }>;
  written: Record<string, { model_answer: string; marking_points: unknown }>;
};

async function Result({ params }: { params: Promise<{ attemptId: string }> }) {
  const id = z.uuid().safeParse((await params).attemptId);
  if (!id.success) notFound();
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");

  const [{ data: attempt }, { data: key }, learner] = await Promise.all([
    supabase
      .from("exam_attempts")
      .select(
        "id, student_id, answers, answer_photos, total_marks, mcq_ids, mcq_score, written_score, score, marking, submitted_at, marked_at, students(display_name), chapters(slug, title, chapter_number)",
      )
      .eq("id", id.data)
      .maybeSingle(),
    supabase.rpc("exam_answer_key", { p_attempt_id: id.data }),
    isLearnerAccount(supabase),
  ]);
  if (!attempt || !attempt.chapters) notFound();
  if (!attempt.submitted_at || !key) redirect(`/exam/${attempt.chapters.slug}`);

  const answerKey = key as unknown as AnswerKey;
  const answers = (attempt.answers ?? {}) as Record<string, number | string>;
  const marking = parseMarking(attempt.marking);
  const marked = Boolean(attempt.marked_at);
  const score = attempt.score === null ? null : Number(attempt.score);
  const pct = score === null ? null : percent(score, attempt.total_marks);
  const sections = paperSections(answerKey.questions);
  const chapter = attempt.chapters;
  // The attempt was readable as this user (RLS), so they may see its photos.
  const admin = createAdminSupabase();
  const photoUrls = admin ? await signedPhotoUrls(admin, parseAnswerPhotos(attempt.answer_photos)) : {};

  const awarded = (q: PaperQuestion): number | null => {
    if (q.kind === "mcq") return answers[q.id] === answerKey.mcq[q.id]?.correct_option ? 1 : 0;
    return marking[q.id]?.awarded ?? null;
  };

  return (
    <>
      <AppHeader studentId={attempt.student_id} studentName={attempt.students?.display_name} showParent={!learner} />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <Link href={`/exam/${chapter.slug}`} className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm text-brand-700">
          <Icon name="chevronLeft" className="h-4 w-4" /> Chapter {chapter.chapter_number} test
        </Link>

        <section className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-slate-500">{chapter.title}</p>
          {marked && score !== null && pct !== null ? (
            <>
              <p className="text-4xl font-bold">
                {formatMarks(score)} <span className="text-2xl font-semibold text-slate-500">/ {attempt.total_marks}</span>
              </p>
              <p className="text-slate-600">
                {pct}% · Grade {gradeBand(pct)}
              </p>
              <p className="mt-1 max-w-md text-slate-700">{headline(pct)}</p>
              {pct >= 50 && (
                <div className="mt-2">
                  <ShareButton
                    card={`kind=test&attempt=${attempt.id}`}
                    text={`I scored ${pct}% in my Chapter ${chapter.chapter_number} test on SmartTutor!`}
                    label="Share my score"
                  />
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-lg font-semibold">
                Multiple choice: {attempt.mcq_score ?? 0} / {attempt.mcq_ids.length}
              </p>
              <p className="text-slate-600">Your written answers aren&apos;t marked yet.</p>
              <MarkAgain attemptId={attempt.id} />
            </>
          )}
          {marked && (
            <ul className="mt-3 flex flex-wrap justify-center gap-2 text-sm">
              {sections.map((s) => {
                const got = s.questions.reduce((n, { q }) => n + (awarded(q) ?? 0), 0);
                return (
                  <li key={s.section} className="rounded-full bg-slate-100 px-3 py-1">
                    Section {s.section}: <strong>{formatMarks(got)}</strong> / {s.questions.length * s.marks}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {sections.map((s) => (
          <section key={s.section} className="flex flex-col gap-3" aria-labelledby={`sec-${s.section}`}>
            <h2 id={`sec-${s.section}`} className="text-lg font-bold">
              Section {s.section}
              <span className="ml-2 text-sm font-normal text-slate-500">{s.label}</span>
            </h2>
            {s.questions.map(({ q, number }) => {
              const got = awarded(q);
              const full = got !== null && got >= q.marks;
              return (
                <article key={q.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                  <div className="flex gap-3">
                    <span className="shrink-0 font-semibold text-slate-500">{number}.</span>
                    <p className="flex-1 font-medium leading-relaxed whitespace-pre-line">{q.prompt}</p>
                    <span
                      className={`shrink-0 self-start rounded-full px-2.5 py-0.5 text-sm font-semibold ${
                        got === null
                          ? "bg-slate-100 text-slate-600"
                          : full
                            ? "bg-emerald-50 text-emerald-800"
                            : got > 0
                              ? "bg-amber-50 text-amber-800"
                              : "bg-orange-50 text-orange-800"
                      }`}
                    >
                      {got === null ? "–" : formatMarks(got)} / {q.marks}
                    </span>
                  </div>
                  {q.kind === "mcq" ? (
                    <McqReview options={q.options} chosen={answers[q.id]} keyItem={answerKey.mcq[q.id]} />
                  ) : (
                    <WrittenReview
                      answer={typeof answers[q.id] === "string" ? (answers[q.id] as string) : ""}
                      keyItem={answerKey.written[q.id]}
                      mark={marking[q.id] ?? null}
                      photos={photoUrls[q.id] ?? []}
                    />
                  )}
                </article>
              );
            })}
          </section>
        ))}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/exam/${chapter.slug}`}
            className="flex h-12 items-center justify-center rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700"
          >
            Try another paper
          </Link>
          <Link
            href={`/learn/${chapter.slug}`}
            className="flex h-12 items-center justify-center rounded-2xl px-6 font-medium text-slate-800 ring-1 ring-slate-300 hover:bg-slate-50"
          >
            Back to the chapter
          </Link>
        </div>
      </main>
    </>
  );
}

function headline(pct: number): string {
  if (pct >= 90) return "Excellent! You know this chapter really well.";
  if (pct >= 75) return "Very good work. Look at the answers below to pick up the last few marks.";
  if (pct >= 50) return "Good effort. Read the feedback on each answer to see what earns the marks.";
  return "Keep going. Reread the chapter, then try another paper.";
}
