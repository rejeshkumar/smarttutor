"use client";
import { useState, type ReactNode } from "react";
import {
  PAGE_KIND_LABEL,
  PRACTICE_LEVEL_LABEL,
  type PracticeLevel,
  type Problem,
  type ProblemKind,
  type Step,
} from "@/lib/lesson/practice";

/**
 * The problem part of a practical Maths page: a worked example the learner opens a step at a
 * time, a "your turn" problem with a choice and hints, a common mistake, or a practice set with
 * full working and self-marking. Remount it per page (key) so each page starts fresh.
 */
export function MathsPractice({ kind, problem }: { kind: ProblemKind; problem: Problem }) {
  switch (kind) {
    case "worked_example":
      return <WorkedExample problem={problem} />;
    case "your_turn":
      return <YourTurn problem={problem} />;
    case "mistake":
      return <Mistake problem={problem} />;
    case "practice":
      return <PracticeSet problem={problem} />;
  }
}

/** "Worked example" above the page title, unless the title already says it. */
export function KindTag({ kind, title }: { kind: ProblemKind; title: string }) {
  const label = PAGE_KIND_LABEL[kind];
  if (title.toLowerCase().startsWith(label.toLowerCase())) return null;
  return <p className="text-xs font-bold tracking-wide text-brand-700 uppercase">{label}</p>;
}

function ProblemBox({ label, children }: { label: string | null; children: string }) {
  return (
    <div className="rounded-2xl bg-brand-50 px-4 py-3.5 ring-1 ring-brand-100 sm:px-5">
      {label && <p className="text-xs font-semibold text-brand-700">{label}</p>}
      <p className="text-lg font-semibold whitespace-pre-line text-slate-900 sm:text-xl">{children}</p>
    </div>
  );
}

function StepCard({ step, number }: { step: Step; number: number }) {
  return (
    <li className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <span
        aria-hidden
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700"
      >
        {number}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-sm font-semibold text-slate-600">
          <span className="sr-only">Step {number}: </span>
          {step.label}
        </p>
        <p className="text-lg leading-relaxed font-semibold whitespace-pre-line text-slate-900">{step.work}</p>
        {step.why && (
          <p className="rounded-lg bg-slate-100 px-3 py-2 text-[0.95rem] text-slate-700">
            <span className="font-semibold text-brand-700">Why: </span>
            {step.why}
          </p>
        )}
      </div>
    </li>
  );
}

function AnswerBox({ children }: { children: string }) {
  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
      <p className="text-xs font-bold text-emerald-700">Answer</p>
      <p className="text-lg font-semibold whitespace-pre-line text-slate-900">{children}</p>
    </div>
  );
}

const buttonPrimary =
  "min-h-12 rounded-xl bg-brand-600 px-5 font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50";
const buttonSecondary = "min-h-11 rounded-xl border border-slate-300 bg-white px-4 font-medium text-slate-800 hover:bg-slate-50";

/** Steps shown one at a time; the learner guesses the next line before opening it. */
function StepByStep({ steps, start = 1, children }: { steps: Step[]; start?: number; children?: ReactNode }) {
  const [shown, setShown] = useState(Math.min(start, steps.length));
  const done = shown >= steps.length;
  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col gap-3" aria-live="polite">
        {steps.slice(0, shown).map((s, i) => (
          <StepCard key={i} step={s} number={i + 1} />
        ))}
      </ol>
      {!done ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-3">
            <button type="button" className={`${buttonPrimary} flex-1 sm:flex-none`} onClick={() => setShown(shown + 1)}>
              Next step
            </button>
            <button type="button" className={buttonSecondary} onClick={() => setShown(steps.length)}>
              Show all
            </button>
          </div>
          <p className="text-sm text-slate-500">
            Step {shown} of {steps.length}. Try to guess the next line before you tap.
          </p>
        </div>
      ) : (
        children
      )}
    </div>
  );
}

function WorkedExample({ problem }: { problem: Problem }) {
  return (
    <div className="flex flex-col gap-4">
      <ProblemBox label={problem.label}>{problem.problem}</ProblemBox>
      <StepByStep steps={problem.steps}>
        {problem.answer && <AnswerBox>{problem.answer}</AnswerBox>}
        {problem.tip && <ExamTip>{problem.tip}</ExamTip>}
      </StepByStep>
    </div>
  );
}

function ExamTip({ children }: { children: string }) {
  return (
    <div className="border-l-4 border-violet-500 py-0.5 pl-4">
      <p className="text-xs font-semibold text-violet-700">Exam tip</p>
      <p className="text-slate-800">{children}</p>
    </div>
  );
}

function YourTurn({ problem }: { problem: Problem }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [hints, setHints] = useState(0);
  const [showWorking, setShowWorking] = useState(false);
  const choice = picked === null ? null : problem.options[picked];
  const solved = problem.options.length === 0 || choice?.correct === true;
  return (
    <div className="flex flex-col gap-4">
      <ProblemBox label={problem.label ?? "Solve it on paper first"}>{problem.problem}</ProblemBox>

      {problem.options.length > 0 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 font-semibold text-slate-900">{problem.ask ?? "Which is the right next step?"}</legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {problem.options.map((o, i) => {
              const selected = picked === i;
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPicked(i)}
                  className={`min-h-14 rounded-xl border-2 px-4 py-2 text-left text-lg font-semibold whitespace-pre-line ${
                    selected
                      ? o.correct
                        ? "border-emerald-600 bg-emerald-50 text-slate-900"
                        : "border-orange-500 bg-orange-50 text-slate-900"
                      : "border-slate-300 bg-white text-slate-900 hover:border-brand-600"
                  }`}
                >
                  {o.text}
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {choice && !choice.correct && (
              <p className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-slate-800">
                <span className="font-semibold text-orange-800">Not quite. </span>
                {choice.feedback ?? "Check that the numbers fit both conditions, then try again."}
              </p>
            )}
            {choice?.correct && (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-slate-800">
                <span className="font-semibold text-emerald-700">Correct. </span>
                {choice.feedback ?? "Now finish it on paper, then compare with the full working."}
              </p>
            )}
          </div>
        </fieldset>
      )}

      {!solved && problem.hints.length > 0 && (
        <div className="flex flex-col gap-2">
          {problem.hints.slice(0, hints).map((h, i) => (
            <p key={i} className="rounded-xl bg-brand-50 px-4 py-3 text-slate-800">
              <span className="font-semibold text-brand-700">Hint {i + 1}: </span>
              {h}
            </p>
          ))}
          {hints < problem.hints.length && (
            <button type="button" className={`${buttonSecondary} self-start`} onClick={() => setHints(hints + 1)}>
              {hints === 0 ? "I'm stuck, give me a hint" : "Another hint"}
            </button>
          )}
        </div>
      )}

      {solved &&
        (showWorking ? (
          <div className="flex flex-col gap-3">
            <ol className="flex flex-col gap-3">
              {problem.steps.map((s, i) => (
                <StepCard key={i} step={s} number={i + 1} />
              ))}
            </ol>
            {problem.answer && <AnswerBox>{problem.answer}</AnswerBox>}
          </div>
        ) : (
          <button type="button" className={`${buttonPrimary} self-start`} onClick={() => setShowWorking(true)}>
            Compare with my working
          </button>
        ))}
      {!solved && (
        <button type="button" className="self-start text-sm text-slate-500 underline" onClick={() => setPicked(problem.options.findIndex((o) => o.correct))}>
          Show me the answer
        </button>
      )}
    </div>
  );
}

function Mistake({ problem }: { problem: Problem }) {
  return (
    <div className="flex flex-col gap-4">
      {problem.problem && <ProblemBox label={problem.label}>{problem.problem}</ProblemBox>}
      <div className="rounded-2xl bg-red-50 px-4 py-3 ring-1 ring-red-200">
        <p className="text-xs font-bold text-red-700">Wrong</p>
        <p className="text-lg font-semibold whitespace-pre-line text-slate-900">{problem.wrong}</p>
      </div>
      {problem.because && <p className="text-slate-700">{problem.because}</p>}
      <div className="rounded-2xl bg-emerald-50 px-4 py-3 ring-1 ring-emerald-200">
        <p className="text-xs font-bold text-emerald-700">Right</p>
        <p className="text-lg font-semibold whitespace-pre-line text-slate-900">{problem.right}</p>
      </div>
      {problem.rule && (
        <div className="border-l-4 border-violet-500 py-0.5 pl-4">
          <p className="text-xs font-semibold text-violet-700">Remember</p>
          <p className="font-medium text-slate-800">{problem.rule}</p>
        </div>
      )}
    </div>
  );
}

const LEVEL_STYLE: Record<PracticeLevel, string> = {
  easy: "bg-emerald-50 text-emerald-700",
  medium: "bg-orange-50 text-orange-800",
  board: "bg-violet-50 text-violet-700",
};

function PracticeSet({ problem }: { problem: Problem }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const [marks, setMarks] = useState<Map<number, boolean>>(() => new Map());
  const right = [...marks.values()].filter(Boolean).length;
  return (
    <div className="flex flex-col gap-4">
      {problem.problem && <p className="text-slate-700">{problem.problem}</p>}
      <ol className="flex flex-col gap-3">
        {problem.items.map((item, i) => {
          const isOpen = open.has(i);
          const mark = marks.get(i);
          return (
            <li key={i} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-600">Problem {i + 1}</p>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${LEVEL_STYLE[item.level]}`}>
                  {PRACTICE_LEVEL_LABEL[item.level]}
                </span>
              </div>
              <p className="text-lg font-semibold whitespace-pre-line text-slate-900">{item.question}</p>
              {!isOpen ? (
                <button
                  type="button"
                  className={`${buttonSecondary} self-start`}
                  onClick={() => setOpen(new Set(open).add(i))}
                >
                  Show answer and working
                </button>
              ) : (
                <>
                  <div className="flex flex-col gap-1.5 rounded-xl bg-slate-100 px-4 py-3">
                    {item.working && <p className="leading-relaxed whitespace-pre-line text-slate-800">{item.working}</p>}
                    <p className="font-bold whitespace-pre-line text-emerald-700">{item.answer}</p>
                  </div>
                  <div className="flex gap-2" role="group" aria-label={`How did problem ${i + 1} go?`}>
                    <button
                      type="button"
                      aria-pressed={mark === true}
                      onClick={() => setMarks(new Map(marks).set(i, true))}
                      className={`min-h-11 flex-1 rounded-xl border-2 bg-white text-sm font-semibold text-emerald-700 ${
                        mark === true ? "border-emerald-600" : "border-emerald-100"
                      }`}
                    >
                      I got it right
                    </button>
                    <button
                      type="button"
                      aria-pressed={mark === false}
                      onClick={() => setMarks(new Map(marks).set(i, false))}
                      className={`min-h-11 flex-1 rounded-xl border-2 bg-white text-sm font-semibold text-orange-800 ${
                        mark === false ? "border-orange-500" : "border-orange-100"
                      }`}
                    >
                      Not yet
                    </button>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ol>
      {marks.size > 0 && (
        <p className="text-center font-semibold text-slate-900" aria-live="polite">
          You got {right} of {marks.size} right
          {right < marks.size ? ". Go back to the worked examples for the ones you missed." : ". Well done!"}
        </p>
      )}
    </div>
  );
}
