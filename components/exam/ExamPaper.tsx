"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { markExam, paperPhotos } from "@/app/exam/actions";
import { AnswerPhotos, type Photo } from "@/components/exam/AnswerPhotos";
import { Icon } from "@/components/ui/Icon";
import {
  EXAM_BLUEPRINT,
  answerHint,
  clock,
  formatMarks,
  paperSections,
  percent,
  secondsLeft,
  type Paper,
} from "@/lib/exam/paper";
import { createBrowserSupabase } from "@/lib/supabase/client";

export type PastAttempt = { id: string; submittedAt: string; score: number | null; total: number };

type Props = {
  studentId: string;
  chapter: { id: string; slug: string; title: string; number: number };
  /** Questions the paper will have of each mark value (1 = multiple choice). */
  counts: Record<1 | 2 | 3 | 4, number>;
  past: PastAttempt[];
  hasOpenPaper: boolean;
  /** Chapter tests are paid-only and this family has used its free ones. */
  locked?: boolean;
  freeTests?: number;
};

const LETTERS = ["A", "B", "C", "D", "E", "F"];
/** Typed answers are saved this long after the learner stops typing. */
const SAVE_DELAY_MS = 1500;

type Stage = "intro" | "loading" | "paper" | "handing-in" | "marking";

/**
 * A chapter test, like a school paper: Section A multiple choice, then 2, 3 and 4 mark written
 * answers. Answers save as the learner types (to the server, and to this device in case the
 * connection drops). When time runs out the paper is handed in as it stands.
 */
export function ExamPaper({ studentId, chapter, counts, past, hasOpenPaper, locked = false, freeTests = 0 }: Props) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("intro");
  const [paper, setPaper] = useState<Paper | null>(null);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "offline" | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [photos, setPhotos] = useState<Record<string, Photo[]>>({});
  const [now, setNow] = useState(() => Date.now());
  const pending = useRef<Record<string, number | string>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handedIn = useRef(false);

  const backupKey = paper ? `st-exam-${paper.attempt_id}` : null;

  const totalMarks = EXAM_BLUEPRINT.reduce((n, b) => n + b.marks * counts[b.marks], 0);
  const questionCount = EXAM_BLUEPRINT.reduce((n, b) => n + counts[b.marks], 0);
  const minutes = Math.min(180, Math.max(10, Math.ceil((totalMarks * 1.6 + 5) / 5) * 5));
  const available = counts[2] + counts[3] + counts[4] > 0;

  async function start() {
    setStage("loading");
    setError(null);
    const supabase = createBrowserSupabase();
    const { data, error: rpcError } = await supabase.rpc("start_chapter_exam", {
      p_student_id: studentId,
      p_chapter_id: chapter.id,
    });
    const p = data as Paper | null;
    if (rpcError || !p) {
      setStage("intro");
      setError("Couldn't open the test. Check your connection and try again.");
      return;
    }
    // Answers saved on this device but not yet on the server (connection dropped) win.
    let local: Record<string, number | string> = {};
    try {
      local = JSON.parse(localStorage.getItem(`st-exam-${p.attempt_id}`) ?? "{}");
    } catch {
      local = {};
    }
    setPaper(p);
    setAnswers({ ...p.answers, ...local });
    if (Object.keys(local).length > 0) pending.current = { ...local };
    setNow(Date.now());
    setPhotos({});
    setStage("paper");
    // Photos added earlier to this paper (only an open paper resumed has any).
    void paperPhotos(p.attempt_id).then(setPhotos).catch(() => null);
    window.scrollTo({ top: 0 });
  }

  const flush = useCallback(async () => {
    if (!paper || Object.keys(pending.current).length === 0) return true;
    const batch = pending.current;
    pending.current = {};
    setSaveState("saving");
    const supabase = createBrowserSupabase();
    const { error: saveError } = await supabase.rpc("save_exam_answers", { p_attempt_id: paper.attempt_id, p_answers: batch });
    if (saveError) {
      pending.current = { ...batch, ...pending.current };
      setSaveState("offline");
      return false;
    }
    setSaveState("saved");
    return true;
  }, [paper]);

  function answer(id: string, value: number | string) {
    setAnswers((prev) => {
      const next = { ...prev, [id]: value };
      if (backupKey) localStorage.setItem(backupKey, JSON.stringify(next));
      return next;
    });
    pending.current[id] = value;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, typeof value === "number" ? 0 : SAVE_DELAY_MS);
  }

  const handIn = useCallback(async () => {
    if (!paper || handedIn.current) return;
    handedIn.current = true;
    setConfirming(false);
    setStage("handing-in");
    if (timer.current) clearTimeout(timer.current);
    const supabase = createBrowserSupabase();
    const { error: submitError } = await supabase.rpc("submit_chapter_exam", { p_attempt_id: paper.attempt_id, p_answers: answers });
    if (submitError) {
      handedIn.current = false;
      setStage("paper");
      setError("Couldn't hand in the paper. Your answers are kept on this device; check your connection and try again.");
      return;
    }
    if (backupKey) localStorage.removeItem(backupKey);
    setStage("marking");
    // Marking can fail (AI busy); the result page offers to mark again, so go there either way.
    await markExam(paper.attempt_id).catch(() => null);
    router.push(`/exam/result/${paper.attempt_id}`);
  }, [paper, answers, backupKey, router]);

  // The clock: hand in when time runs out.
  const left = paper ? secondsLeft(paper.started_at, paper.duration_minutes, now) : 0;
  const handInRef = useRef(handIn);
  useEffect(() => {
    handInRef.current = handIn;
  }, [handIn]);
  useEffect(() => {
    if (stage !== "paper" || !paper) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (secondsLeft(paper.started_at, paper.duration_minutes, t) === 0) handInRef.current();
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stage, paper]);

  // Save before the tab closes or the phone switches apps.
  useEffect(() => {
    if (stage !== "paper") return;
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [stage, flush]);

  if (stage === "intro" || stage === "loading") {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <Link href={`/learn/${chapter.slug}`} className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm text-brand-700">
          <Icon name="chevronLeft" className="h-4 w-4" /> Back to the chapter
        </Link>
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Chapter {chapter.number} test</p>
          <h1 className="text-2xl font-bold leading-snug">{chapter.title}</h1>
        </div>

        {!available ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-700">
            This chapter&apos;s test isn&apos;t ready yet. Your teacher is still writing the questions. Try a quick check at the end of each
            section meanwhile.
          </p>
        ) : (
          <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Stat label="Marks" value={String(totalMarks)} />
              <Stat label="Time" value={`${minutes} min`} />
              <Stat label="Questions" value={String(questionCount)} />
            </div>
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="py-1 font-medium">Section</th>
                  <th className="py-1 font-medium">Type</th>
                  <th className="py-1 text-right font-medium">Marks</th>
                </tr>
              </thead>
              <tbody>
                {EXAM_BLUEPRINT.filter((b) => counts[b.marks] > 0).map((b) => (
                  <tr key={b.section} className="border-t border-slate-100">
                    <td className="py-2 font-semibold">{b.section}</td>
                    <td className="py-2">
                      {counts[b.marks]} × {b.label.toLowerCase()} ({b.marks} mark{b.marks === 1 ? "" : "s"} each)
                    </td>
                    <td className="py-2 text-right">{b.marks * counts[b.marks]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="flex flex-col gap-1.5 text-sm text-slate-600">
              <li className="flex gap-2">
                <Icon name="pencil" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                Type your written answers, or write them on paper like in the board exam and add a photo. Show the steps in sums.
              </li>
              <li className="flex gap-2">
                <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                Your answers save as you go. When the time is up, the paper is handed in.
              </li>
              <li className="flex gap-2">
                <Icon name="star" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                Written answers are marked point by point, like a teacher would, and you see what got marks.
              </li>
            </ul>
            {error && (
              <p role="alert" className="text-sm text-rose-700">
                {error}
              </p>
            )}
            {locked ? (
              <div className="flex flex-col gap-2 rounded-xl bg-brand-50 p-4 text-sm text-slate-700 ring-1 ring-brand-100">
                <p>
                  {freeTests > 0
                    ? `You've had your ${freeTests} free chapter test${freeTests === 1 ? "" : "s"}. More tests are part of the SmartTutor plan.`
                    : "Chapter tests are part of the SmartTutor plan."}{" "}
                  Ask a parent to look at the plan to switch them on.
                </p>
                <Link href="/pricing" className="font-semibold text-brand-700 underline">
                  See the plan
                </Link>
              </div>
            ) : (
            <button
              type="button"
              onClick={start}
              disabled={stage === "loading"}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700 disabled:opacity-60 sm:self-start"
            >
              {stage === "loading" ? "Opening…" : hasOpenPaper ? "Continue my test" : "Start the test"}
              <Icon name="arrowRight" className="h-5 w-5" />
            </button>
            )}
          </section>
        )}

        {past.length > 0 && (
          <section className="flex flex-col gap-2" aria-labelledby="past-heading">
            <h2 id="past-heading" className="font-semibold">
              Your earlier tests
            </h2>
            <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {past.map((a) => (
                <li key={a.id} className="border-t border-slate-100 first:border-t-0">
                  <Link href={`/exam/result/${a.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                    <span className="flex-1 text-sm text-slate-600">
                      {new Date(a.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    <span className="font-semibold">
                      {a.score === null ? "Not marked yet" : `${formatMarks(a.score)} / ${a.total} (${percent(a.score, a.total)}%)`}
                    </span>
                    <Icon name="chevronRight" className="h-4 w-4 text-slate-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    );
  }

  if (!paper) return null;

  if (stage === "handing-in" || stage === "marking") {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 px-6 py-16 text-center" aria-live="polite">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" aria-hidden />
        <h1 className="text-xl font-bold">{stage === "handing-in" ? "Handing in your paper…" : "Marking your answers…"}</h1>
        <p className="text-slate-600">
          {stage === "marking" ? "Your teacher (the AI) is reading each written answer. This takes about half a minute." : "One moment."}
        </p>
      </main>
    );
  }

  const sections = paperSections(paper.questions);
  const answered = paper.questions.filter((q) =>
    q.kind === "mcq"
      ? typeof answers[q.id] === "number"
      : String(answers[q.id] ?? "").trim().length > 0 || (photos[q.id]?.length ?? 0) > 0,
  ).length;
  const lowTime = left <= 300;

  return (
    <>
      {/* Exam bar: leave, the clock and hand in stay in reach while scrolling. */}
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <Link
            href={`/learn/${chapter.slug}`}
            aria-label="Leave the test (the clock keeps running)"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <Icon name="x" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">Chapter {chapter.number} test</p>
            <p className="text-xs text-slate-500">
              {answered} of {paper.questions.length} answered
              {saveState === "saving" ? " · saving…" : saveState === "saved" ? " · saved" : saveState === "offline" ? " · not saved, check your connection" : ""}
            </p>
          </div>
          <span
            role="timer"
            aria-label={`${Math.ceil(left / 60)} minutes left`}
            className={`rounded-xl px-3 py-1.5 font-mono text-base font-semibold tabular-nums ${
              lowTime ? "bg-orange-50 text-orange-700 ring-1 ring-orange-300" : "bg-slate-100 text-slate-800"
            }`}
          >
            {clock(left)}
          </span>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-5 pb-32 sm:px-6">
        <header className="flex flex-col gap-1 border-b border-slate-200 pb-4">
          <h1 className="text-xl font-bold leading-snug">{chapter.title}</h1>
          <p className="text-sm text-slate-600">
            Maximum marks: {paper.total_marks} · Time: {paper.duration_minutes} minutes · All questions are compulsory.
          </p>
        </header>

        {sections.map((s) => (
          <section key={s.section} className="flex flex-col gap-5" aria-labelledby={`sec-${s.section}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={`sec-${s.section}`} className="text-lg font-bold">
                Section {s.section}
                <span className="ml-2 text-sm font-normal text-slate-500">{s.label}</span>
              </h2>
              <span className="shrink-0 text-sm text-slate-500">
                {s.questions.length} × {s.marks} = {s.questions.length * s.marks} marks
              </span>
            </div>
            {s.questions.map(({ q, number }) => (
              <article key={q.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="flex gap-3">
                  <span className="shrink-0 font-semibold text-slate-500">{number}.</span>
                  <p className="flex-1 font-medium leading-relaxed whitespace-pre-line">{q.prompt}</p>
                  <span className="shrink-0 self-start rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    {q.marks} {q.marks === 1 ? "mark" : "marks"}
                  </span>
                </div>
                {q.kind === "mcq" ? (
                  <div role="radiogroup" aria-label={`Question ${number} options`} className="flex flex-col gap-2 sm:pl-7">
                    {q.options.map((opt, i) => {
                      const chosen = answers[q.id] === i;
                      return (
                        <button
                          key={i}
                          type="button"
                          role="radio"
                          aria-checked={chosen}
                          onClick={() => answer(q.id, i)}
                          className={`flex min-h-12 items-center gap-3 rounded-xl border-2 px-3 py-2 text-left transition ${
                            chosen ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <span
                            aria-hidden
                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm font-semibold ${
                              chosen ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {LETTERS[i]}
                          </span>
                          <span className="flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5 sm:pl-7">
                    <textarea
                      aria-label={`Your answer to question ${number}`}
                      value={String(answers[q.id] ?? "")}
                      onChange={(e) => answer(q.id, e.target.value)}
                      onBlur={flush}
                      rows={q.marks <= 2 ? 4 : q.marks === 3 ? 6 : 9}
                      maxLength={5000}
                      spellCheck
                      placeholder={(photos[q.id]?.length ?? 0) > 0 ? "Anything to add to your photo? (optional)" : "Write your answer…"}
                      className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2.5 leading-relaxed outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
                    />
                    <p className="text-xs text-slate-500">{answerHint(q.marks)}</p>
                    <AnswerPhotos
                      attemptId={paper.attempt_id}
                      questionId={q.id}
                      number={number}
                      photos={photos[q.id] ?? []}
                      onChange={(list) => setPhotos((prev) => ({ ...prev, [q.id]: list }))}
                    />
                  </div>
                )}
              </article>
            ))}
          </section>
        ))}

        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-6">
          {confirming ? (
            <>
              <p className="flex-1 text-sm">
                {answered < paper.questions.length
                  ? `${paper.questions.length - answered} question${paper.questions.length - answered === 1 ? " is" : "s are"} still blank. Hand in anyway?`
                  : "Hand in your paper? You can't change answers after this."}
              </p>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="h-12 rounded-2xl px-4 font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
              >
                Keep writing
              </button>
              <button type="button" onClick={handIn} className="h-12 rounded-2xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700">
                Hand in
              </button>
            </>
          ) : (
            <>
              <p className="flex-1 text-sm text-slate-600">
                {answered} of {paper.questions.length} answered
              </p>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="h-12 rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700"
              >
                Hand in my paper
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-xl font-bold">{value}</span>
    </div>
  );
}
