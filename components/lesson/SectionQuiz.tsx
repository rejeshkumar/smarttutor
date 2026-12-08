"use client";
import { useEffect, useRef, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";

type Question = { id: string; prompt: string; options: string[] };
type Feedback = { chosen: number; correct: boolean; correctOption: number; explanation: string | null };
type Result = { score: number; total: number; passed: boolean };

type Props = {
  studentId: string;
  section: { id: string; code: string; title: string };
  /** What the pass button says, e.g. "Next section" or "Finish chapter". */
  nextLabel: string;
  onPassed: () => void;
  onNext: () => void;
  onReadAgain: () => void;
};

const LETTERS = ["A", "B", "C", "D", "E", "F"];

/**
 * The quick check at the end of a section: up to 3 questions, one at a time, with the right
 * answer and a short reason after each. 2 of 3 right opens the next section; the learner can
 * try again as often as they like (each try picks again from the section's questions).
 */
export function SectionQuiz({ studentId, section, nextLabel, onPassed, onNext, onReadAgain }: Props) {
  const [attempt, setAttempt] = useState<{ id: string; passMark: number; questions: Question[] } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [round, setRound] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  function retry() {
    setAttempt(null);
    setRound((r) => r + 1);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createBrowserSupabase();
      const { data, error } = await supabase.rpc("start_section_quiz", {
        p_student_id: studentId,
        p_section_id: section.id,
      });
      if (cancelled) return;
      const d = data as { attempt_id: string; pass_mark: number; questions: Question[] } | null;
      if (error || !d) {
        setLoadError("Couldn't load the quick check. Check your connection and try again.");
        return;
      }
      setAttempt({ id: d.attempt_id, passMark: d.pass_mark, questions: d.questions });
      setIndex(0);
      setFeedback([]);
      setResult(null);
      setLoadError(null);
    })();
    return () => {
      cancelled = true;
    };
  }, [studentId, section.id, round]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [index, result, attempt?.id]);

  // On a phone the reason can sit below the screen; bring it into view after each answer.
  const answered = Boolean(feedback[index]);
  useEffect(() => {
    if (!answered) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    feedbackRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  }, [answered, index]);

  async function choose(option: number) {
    if (!attempt || busy || feedback[index]) return;
    setBusy(true);
    const supabase = createBrowserSupabase();
    const { data, error } = await supabase.rpc("answer_section_quiz", {
      p_attempt_id: attempt.id,
      p_question_id: attempt.questions[index].id,
      p_option: option,
    });
    setBusy(false);
    if (error || !data) {
      setLoadError("Couldn't check that answer. Check your connection and tap it again.");
      return;
    }
    setLoadError(null);
    const r = data as {
      correct: boolean;
      correct_option: number;
      explanation: string | null;
      done: boolean;
      score: number | null;
      total: number;
      passed: boolean | null;
    };
    setFeedback((prev) => {
      const next = [...prev];
      next[index] = { chosen: option, correct: r.correct, correctOption: r.correct_option, explanation: r.explanation };
      return next;
    });
    if (r.done && r.score !== null) {
      const res = { score: r.score, total: r.total, passed: Boolean(r.passed) };
      setResult(res);
      if (res.passed) onPassed();
    }
  }

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
      <span>
        {section.code} {section.title}
      </span>
      {attempt && !showResult() && (
        <span>
          Question {index + 1} of {attempt.questions.length}
        </span>
      )}
    </div>
  );

  function showResult() {
    return result !== null && index >= (attempt?.questions.length ?? 0);
  }

  const bar = (children: React.ReactNode) => (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:pl-[calc(17rem+3.5rem)]">
        {children}
      </div>
    </div>
  );

  if (loadError && !attempt) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p role="alert">{loadError}</p>
          <button type="button" onClick={retry} className="mt-4 rounded-lg bg-brand-600 px-5 py-2 font-semibold text-white">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <p className="text-slate-500">Loading the quick check…</p>
      </div>
    );
  }

  if (showResult() && result) {
    const missed = attempt.questions
      .map((q, i) => ({ q, f: feedback[i] }))
      .filter(({ f }) => f && !f.correct);
    return (
      <div className="flex flex-col gap-4">
        {header}
        <section className="mx-auto flex w-full max-w-2xl flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="self-start rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            Quick check done
          </span>
          <h1 ref={headingRef} tabIndex={-1} className="text-center text-5xl font-extrabold outline-none">
            {result.score} / {result.total}
          </h1>
          <p className="text-center text-slate-600">
            {result.passed
              ? missed.length === 0
                ? "All right. Well done!"
                : `Nice work! ${missed.length === 1 ? "One" : missed.length} to look at again:`
              : `You need ${attempt.passMark} right to go on. Read the section again or try again with new questions.`}
          </p>
          {missed.length > 0 && (
            <ul className="flex flex-col divide-y divide-slate-100 border-t border-slate-100 text-sm">
              {missed.map(({ q, f }) => (
                <li key={q.id} className="py-2">
                  <span className="text-slate-700">{q.prompt}</span>{" "}
                  <span className="font-semibold text-emerald-700">Answer: {q.options[f!.correctOption]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        {bar(
          result.passed ? (
            <>
              <button type="button" onClick={retry} className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium">
                Try again
              </button>
              <button type="button" onClick={onNext} className="rounded-lg bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700">
                {nextLabel} →
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={onReadAgain} className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium">
                Read the section again
              </button>
              <button
                type="button"
                onClick={retry}
                className="rounded-lg bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700"
              >
                Try again
              </button>
            </>
          ),
        )}
      </div>
    );
  }

  const q = attempt.questions[index];
  const f = feedback[index];
  const isLastQuestion = index === attempt.questions.length - 1;
  return (
    <div className="flex flex-col gap-4">
      {header}
      <section className="mx-auto flex w-full max-w-2xl flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">Quick check</span>
          <span className="flex gap-1.5" aria-hidden>
            {attempt.questions.map((x, i) => (
              <span key={x.id} className={`h-1.5 w-7 rounded-full ${i <= index ? "bg-brand-600" : "bg-slate-200"}`} />
            ))}
          </span>
        </div>
        <h1 ref={headingRef} tabIndex={-1} className="text-xl font-bold leading-snug outline-none">
          {q.prompt}
        </h1>
        <div className="flex flex-col gap-2.5" role="group" aria-label="Answers">
          {q.options.map((opt, i) => {
            const right = f && i === f.correctOption;
            const wrong = f && i === f.chosen && !f.correct;
            return (
              <button
                key={i}
                type="button"
                disabled={Boolean(f) || busy}
                onClick={() => choose(i)}
                className={`flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-base transition ${
                  right
                    ? "border-emerald-500 bg-emerald-50"
                    : wrong
                      ? "border-rose-400 bg-rose-50"
                      : "border-slate-200 bg-white enabled:hover:border-brand-600 enabled:hover:bg-brand-50"
                } ${f && !right && !wrong ? "opacity-60" : ""}`}
              >
                <span className="font-semibold text-slate-500">{LETTERS[i]}</span>
                <span className="flex-1">{opt}</span>
                {right && <span aria-label="right answer">✓</span>}
                {wrong && <span aria-label="your answer, wrong">✗</span>}
              </button>
            );
          })}
        </div>
        <div ref={feedbackRef} aria-live="polite" className="scroll-mb-24">
          {f && (
            <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm leading-6 text-slate-700">
              <strong className={f.correct ? "text-emerald-700" : "text-rose-700"}>{f.correct ? "Right! " : "Not quite. "}</strong>
              {f.explanation}
            </p>
          )}
          {loadError && (
            <p role="alert" className="text-sm text-rose-700">
              {loadError}
            </p>
          )}
        </div>
      </section>
      {bar(
        <>
          <span className="text-sm text-slate-500">Get {attempt.passMark} right to open the next section</span>
          <button
            type="button"
            disabled={!f}
            onClick={() => setIndex((i) => i + 1)}
            className="rounded-lg bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700 disabled:opacity-40"
          >
            {isLastQuestion ? "See my score" : "Next question"}
          </button>
        </>,
      )}
    </div>
  );
}
