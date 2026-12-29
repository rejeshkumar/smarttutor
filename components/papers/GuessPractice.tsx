"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { revealGuessAnswer } from "@/app/papers/actions";
import { McqReview } from "@/components/exam/Review";
import { RichText } from "@/components/papers/RichText";
import { Icon } from "@/components/ui/Icon";
import { formatMarks } from "@/lib/exam/paper";
import type { PracticeAnswer, PracticeQuestion } from "@/lib/papers/guess";
import { parsePracticeMarks, practiceStore, type PracticeMark } from "@/lib/papers/practice-marks";

const LETTERS = ["A", "B", "C", "D"];
const PARTS = ["(i)", "(ii)", "(iii) (A)", "(iii) (B)"];

/**
 * Practising a chapter's guess questions one at a time, with no clock: answer in your head or on
 * paper, then see the answer and where its marks are. What the learner ticks stays on this device.
 */
export function GuessPractice({ studentId, questions, backHref }: { studentId: string; questions: PracticeQuestion[]; backHref: string }) {
  const [at, setAt] = useState(0);
  const [marks, setMarks] = useState<Record<string, PracticeMark>>({});
  const [answers, setAnswers] = useState<Record<string, PracticeAnswer>>({});
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const kept = parsePracticeMarks(localStorage.getItem(practiceStore(studentId)));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage can only be read after the page has loaded
    setMarks(kept);
    const next = questions.findIndex((q) => !kept[q.ref]);
    if (next > 0) setAt(next);
  }, [studentId, questions]);

  const q = questions[at];
  const answer = answers[q.ref];
  const done = questions.filter((x) => marks[x.ref]).length;

  function mark(ref: string, m: PracticeMark) {
    // Read again first: another tab may have practised a different chapter meanwhile.
    const all = { ...parsePracticeMarks(localStorage.getItem(practiceStore(studentId))), [ref]: m };
    localStorage.setItem(practiceStore(studentId), JSON.stringify(all));
    setMarks(all);
  }

  async function reveal(choice?: number) {
    setBusy(true);
    setError(null);
    const got = await revealGuessAnswer({ studentId, ref: q.ref }).catch(() => null);
    setBusy(false);
    if (!got) {
      setError("Couldn't get the answer. Check your connection and try again.");
      return;
    }
    setAnswers((prev) => ({ ...prev, [q.ref]: got }));
    if (choice !== undefined && got.kind === "mcq") {
      setPicked((prev) => ({ ...prev, [q.ref]: choice }));
      mark(q.ref, choice === got.correct ? "right" : "again");
    }
  }

  function go(to: number) {
    setAt(to);
    setError(null);
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-slate-600">
          Question {at + 1} of {questions.length} · {done} done
        </p>
        <div className="flex gap-1" aria-hidden>
          {questions.map((x, i) => (
            <span
              key={x.ref}
              className={`h-1.5 flex-1 rounded-full ${i === at ? "bg-brand-600" : marks[x.ref] === "right" ? "bg-emerald-500" : marks[x.ref] === "again" ? "bg-amber-400" : "bg-slate-200"}`}
            />
          ))}
        </div>
      </div>

      <article key={q.ref} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-slate-500">{q.source}</span>
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
            {q.marks} {q.marks === 1 ? "mark" : "marks"}
          </span>
        </div>
        {q.case && <h2 className="font-semibold">{q.case.title}</h2>}
        <RichText text={q.prompt} className={q.case ? "text-slate-800" : "font-medium"} lead={q.or ? <b>(A)</b> : undefined} />
        {q.or && (
          <>
            <p className="text-center text-xs font-bold tracking-widest text-slate-500">OR</p>
            <RichText text={q.or} className="font-medium" lead={<b>(B)</b>} />
          </>
        )}
        {q.case?.parts.map((p, i) => (
          <div key={i} className="flex flex-col gap-2">
            {i === 3 && <p className="text-center text-xs font-bold tracking-widest text-slate-500">OR</p>}
            <div className="flex gap-2">
              <div className="min-w-0 flex-1">
                <RichText text={p} className="font-medium" lead={<span className="text-slate-500">{PARTS[i]}</span>} />
              </div>
              <span className="shrink-0 text-xs text-slate-500">{i < 2 ? "1 mark" : "2 marks"}</span>
            </div>
          </div>
        ))}

        {q.options &&
          (answer?.kind === "mcq" ? (
            <div aria-live="polite" className="flex flex-col gap-2">
              <p className={`font-semibold ${picked[q.ref] === answer.correct ? "text-emerald-700" : "text-orange-700"}`}>
                {picked[q.ref] === answer.correct ? "Correct!" : `Not this time. The answer is ${LETTERS[answer.correct]}.`}
              </p>
              <McqReview options={q.options} chosen={picked[q.ref]} keyItem={{ correct_option: answer.correct, explanation: answer.explanation }} />
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {q.options.map((o, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={busy}
                  onClick={() => reveal(i)}
                  className="flex min-h-12 items-center gap-3 rounded-xl border-2 border-slate-200 px-3 py-2 text-left hover:border-slate-300 disabled:opacity-60"
                >
                  <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-500">
                    {LETTERS[i]}
                  </span>
                  <span className="flex-1">{o}</span>
                </button>
              ))}
            </div>
          ))}

        {!q.options && !answer && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-slate-600">Write your answer on paper first. Then check it with the marking steps.</p>
            <button
              type="button"
              disabled={busy}
              onClick={() => reveal()}
              className="h-12 rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700 disabled:opacity-60 sm:self-start"
            >
              {busy ? "Getting the answer…" : "Show the answer"}
            </button>
          </div>
        )}
        {answer?.kind === "written" && (
          <div className="flex flex-col gap-4" aria-live="polite">
            {answer.answers.map((a, i) => (
              <section key={i} className="flex flex-col gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                <h3 className="font-semibold">Answer{q.case ? ` ${PARTS[i]}` : answer.answers.length > 1 ? ` (${LETTERS[i]})` : ""}</h3>
                <RichText text={a.answer} className="text-slate-800" />
                <details className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 font-semibold text-brand-700">
                    <Icon name="chevronRight" className="h-4 w-4 transition group-open:rotate-90" />
                    Where the marks are
                  </summary>
                  <ul className="flex flex-col gap-1.5">
                    {a.points.map((p, n) => (
                      <li key={n} className="flex gap-3">
                        <span className="flex-1 text-slate-800">{p.point}</span>
                        <span className="shrink-0 font-semibold text-slate-600">{formatMarks(p.marks)}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </section>
            ))}
            <div role="group" aria-label="How did you do?" className="flex gap-2">
              {(
                [
                  ["right", "I got it"],
                  ["again", "Practise again"],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={marks[q.ref] === m}
                  onClick={() => mark(q.ref, m)}
                  className={`h-12 flex-1 rounded-xl border-2 font-semibold ${marks[q.ref] === m ? "border-brand-600 bg-brand-50 text-brand-800" : "border-slate-200 text-slate-700 hover:border-slate-300"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}
      </article>

      <div className="flex gap-3">
        <button
          type="button"
          disabled={at === 0}
          onClick={() => go(at - 1)}
          className="flex h-12 flex-1 items-center justify-center gap-1 rounded-2xl font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-40"
        >
          <Icon name="chevronLeft" className="h-5 w-5" /> Previous
        </button>
        {at < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => go(at + 1)}
            className="flex h-12 flex-1 items-center justify-center gap-1 rounded-2xl bg-brand-600 font-semibold text-white hover:bg-brand-700"
          >
            Next <Icon name="chevronRight" className="h-5 w-5" />
          </button>
        ) : (
          <Link href={backHref} className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-brand-600 font-semibold text-white hover:bg-brand-700">
            All chapters
          </Link>
        )}
      </div>
    </>
  );
}
