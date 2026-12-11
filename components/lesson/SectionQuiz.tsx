"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SoundToggle } from "@/components/look/SoundToggle";
import { cheer, primeAudio } from "@/lib/look/feedback";
import { pickTeachingPage, type TeachingPage } from "@/lib/lesson/teaching-page";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { quizReaction } from "@/lib/buddy/lines";
import type { BuddyStyle } from "@/lib/buddy/style";
import { Buddy } from "@/components/buddy/Buddy";

type Question = { id: string; prompt: string; options: string[] };
type Feedback = { chosen: number; correct: boolean; correctOption: number; explanation: string | null };
type Result = { score: number; total: number; passed: boolean };

type Props = {
  studentId: string;
  /** How Tara, the study buddy, talks to this learner. */
  buddyStyle?: BuddyStyle;
  section: { id: string; code: string; title: string };
  /** What the pass button says, e.g. "Next section" or "Finish chapter". */
  nextLabel: string;
  onPassed: () => void;
  onNext: () => void;
  onReadAgain: () => void;
  /** The section's pages, so the result can point each miss at the page that teaches it. */
  pages: TeachingPage[];
  onOpenPage: (pageId: string) => void;
};

const LETTERS = ["A", "B", "C", "D", "E", "F"];

/**
 * The quick check at the end of a section: up to 3 questions, one at a time, with the right
 * answer and a short reason after each. 2 of 3 right opens the next section; the learner can
 * try again as often as they like (each try picks again from the section's questions).
 */
export function SectionQuiz({ studentId, buddyStyle = "english", section, nextLabel, onPassed, onNext, onReadAgain, pages, onOpenPage }: Props) {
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

  // The feedback panel is pinned to the bottom; move focus to its button for keyboard users.
  const answered = Boolean(feedback[index]);
  useEffect(() => {
    if (answered) feedbackRef.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [answered, index]);

  async function choose(option: number) {
    if (!attempt || busy || feedback[index]) return;
    primeAudio(); // inside the tap, so phones allow the sound once the answer is back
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
    cheer(r.done && r.passed ? "levelUp" : r.correct ? "right" : "wrong");
    if (r.done && r.score !== null) {
      const res = { score: r.score, total: r.total, passed: Boolean(r.passed) };
      setResult(res);
      if (res.passed) onPassed();
    }
  }

  // Focus mode: a slim bar with a way out, the section and one dash per question replace the
  // chapter card, so on a phone the question starts at the top of the screen.
  const header = (
    <div className="mx-auto flex w-full max-w-2xl items-center gap-3">
      <Link
        href="/dashboard"
        aria-label="Leave the quick check"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 lg:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </Link>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700">
        Quick check · {section.code} {section.title}
      </span>
      {attempt && !showResult() && (
        <span className="flex shrink-0 gap-1.5" aria-label={`Question ${index + 1} of ${attempt.questions.length}`}>
          {attempt.questions.map((x, i) => (
            <span key={x.id} className={`h-1.5 w-6 rounded-full ${i <= index ? "bg-brand-600" : "bg-slate-200"}`} />
          ))}
        </span>
      )}
      <SoundToggle />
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
    const marks = attempt.questions.map((q, i) => ({ q, f: feedback[i] }));
    const missed = marks
      .filter(({ f }) => f && !f.correct)
      .map(({ q, f }) => {
        const pageId = pickTeachingPage(`${q.prompt} ${q.options[f!.correctOption]} ${f!.explanation ?? ""}`, pages);
        return { q, f: f!, page: pages.find((p) => p.id === pageId) ?? null };
      });
    // Pages to reread, in reading order, each once.
    const reread = pages.filter((p) => missed.some((m) => m.page?.id === p.id));
    const reaction = quizReaction(buddyStyle, result, attempt.id);
    const secondary = "flex h-12 flex-1 sm:flex-none items-center justify-center rounded-2xl bg-white px-5 font-medium text-slate-800 ring-1 ring-slate-300 hover:bg-slate-50";
    const primary = "flex h-12 flex-1 sm:flex-none items-center justify-center rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700";
    return (
      <div className="flex flex-col gap-4">
        {header}
        <section className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-28">
          <div className="flex flex-col items-center gap-2 pt-2 text-center">
            <Buddy mood={reaction.mood} className="h-20 w-20" />
            <p className="st-pop max-w-sm rounded-2xl bg-amber-50 px-4 py-2 text-amber-900 ring-1 ring-amber-200">{reaction.text}</p>
            <div className="flex gap-2" aria-hidden>
              {marks.map(({ q, f }) => (
                <span
                  key={q.id}
                  className={`grid h-10 w-10 place-items-center rounded-full text-lg font-bold ring-2 ${
                    f?.correct ? "bg-emerald-50 text-emerald-700 ring-emerald-300" : "bg-orange-50 text-orange-700 ring-orange-300"
                  }`}
                >
                  {f?.correct ? "✓" : "✗"}
                </span>
              ))}
            </div>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
              {result.passed ? (missed.length === 0 ? "All right. Well done!" : "Nice work!") : "Not yet. Let's look again."}
            </h1>
            <p className="text-slate-600">
              {result.score} of {result.total} right.{" "}
              {result.passed
                ? missed.length === 0
                  ? "The next section is open."
                  : "The next section is open. One more look at this:"
                : `Get ${attempt.passMark} right to open the next section.${
                    reread.length > 0 ? ` ${reread.length === 1 ? "One short page covers" : `${reread.length} short pages cover`} what you missed.` : ""
                  }`}
            </p>
          </div>
          {missed.length > 0 && (
            <ul className="flex flex-col gap-3">
              {missed.map(({ q, f, page }) => (
                <li key={q.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="font-medium leading-snug">{q.prompt}</p>
                  <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span className="text-orange-700">You said {q.options[f.chosen]}</span>
                    <span className="font-semibold text-emerald-700">Answer: {q.options[f.correctOption]}</span>
                  </p>
                  {page && (
                    <button
                      type="button"
                      onClick={() => onOpenPage(page.id)}
                      className="mt-2 text-left text-sm font-semibold text-brand-700 hover:underline"
                    >
                      Reread: {page.title} ›
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
        {bar(
          result.passed ? (
            <>
              <button type="button" onClick={retry} className={secondary}>
                Try again
              </button>
              <button type="button" onClick={onNext} className={primary}>
                {nextLabel} →
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={retry} className={secondary}>
                Try new questions
              </button>
              <button
                type="button"
                onClick={() => (reread.length > 0 ? onOpenPage(reread[0].id) : onReadAgain())}
                className={primary}
              >
                {reread.length === 0
                  ? "Read the section again"
                  : `Reread ${reread.length === 1 ? "1 page" : `${reread.length} pages`}`}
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
      <section className="mx-auto flex w-full max-w-2xl flex-col gap-4 pt-2 sm:rounded-2xl sm:border sm:border-slate-200 sm:bg-white sm:p-8 sm:shadow-sm">
        <div className="flex flex-col gap-1.5">
          <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold leading-snug outline-none">
            {q.prompt}
          </h1>
          <p className="text-sm text-slate-500">
            Question {index + 1} of {attempt.questions.length} · get {attempt.passMark} right to open the next section
          </p>
        </div>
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
                className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left text-base font-medium transition ${
                  right
                    ? "border-emerald-400 bg-emerald-50"
                    : wrong
                      ? "border-orange-300 bg-orange-50"
                      : "border-slate-200 bg-white enabled:hover:border-brand-600 enabled:hover:bg-brand-50"
                } ${f && !right && !wrong ? "opacity-60" : ""}`}
              >
                <span
                  aria-hidden
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-semibold ${
                    right ? "bg-emerald-600 text-white" : wrong ? "bg-orange-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {LETTERS[i]}
                </span>
                <span className="flex-1">{opt}</span>
                {right && <span className="shrink-0 text-xs font-semibold text-emerald-700">Correct</span>}
                {wrong && <span className="shrink-0 text-xs font-semibold text-orange-700">Your answer</span>}
              </button>
            );
          })}
        </div>
        {loadError && (
          <p role="alert" className="text-sm text-rose-700">
            {loadError}
          </p>
        )}
        {/* Room for the feedback panel so it never covers the last answer. */}
        {f && <div aria-hidden className="h-40" />}
      </section>
      {f && (
        <div ref={feedbackRef} className="fixed inset-x-0 bottom-0 z-10 rounded-t-3xl bg-white shadow-[0_-8px_24px_rgba(15,23,42,0.1)]">
          <div
            aria-live="polite"
            className="mx-auto flex max-w-7xl flex-col gap-3 px-4 pt-4 pb-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6 lg:pl-[calc(17rem+3.5rem)]"
          >
            <div className="flex-1">
              <p className={`font-semibold ${f.correct ? "text-emerald-700" : "text-orange-700"}`}>
                {f.correct ? "Right!" : "Not quite"}
              </p>
              {f.explanation && <p className="mt-1 text-sm leading-6 text-slate-700">{f.explanation}</p>}
            </div>
            <button
              type="button"
              onClick={() => setIndex((i) => i + 1)}
              className="h-12 shrink-0 rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700"
            >
              {isLastQuestion ? "See my score" : "Next question"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
