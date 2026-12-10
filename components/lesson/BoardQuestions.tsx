"use client";
import { useMemo, useState } from "react";
import { groupRepeats, marksText, yearsText, type Asked } from "@/lib/board/papers";
import type { MarkingPoint } from "@/lib/exam/paper";
import { Icon } from "@/components/ui/Icon";

/** One published past board question, as the lesson gets it. */
export type BoardQuestion = {
  id: string;
  sectionId: string | null;
  year: number;
  exam: string;
  setCode: string;
  questionNumber: string;
  marks: number;
  kind: string;
  prompt: string;
  options: string[];
  answer: string | null;
  markingPoints: MarkingPoint[];
  hasFigure: boolean;
};

export type BoardGroup = { question: BoardQuestion; asked: Asked[] };

/** Repeats shown once, newest and highest-marked first, per section. */
export function boardGroups(questions: BoardQuestion[]): BoardGroup[] {
  return groupRepeats(questions).sort(
    (a, b) => b.asked.length - a.asked.length || b.question.year - a.question.year || a.question.marks - b.question.marks,
  );
}

const KIND: Record<string, string> = {
  mcq: "MCQ",
  assertion_reason: "Assertion-reason",
  case_based: "Case based",
};

function AskedLine({ asked }: { asked: Asked[] }) {
  const detail = asked
    .map((a) => `${a.year}${a.exam === "main" ? "" : " supplementary"}, set ${a.setCode}, Q${a.questionNumber}`)
    .join("; ");
  return (
    <span title={detail}>
      Asked in {yearsText(asked)}
      {asked.length > 1 && <span className="ml-1 font-semibold text-amber-700">· {asked.length} times</span>}
    </span>
  );
}

function QuestionCard({ group }: { group: BoardGroup }) {
  const [open, setOpen] = useState(false);
  const q = group.question;
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <p className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
        <span className="rounded-full bg-slate-900 px-2 py-0.5 font-semibold text-white">
          {marksText(q.marks)} {q.marks === 1 ? "mark" : "marks"}
        </span>
        <AskedLine asked={group.asked} />
        {KIND[q.kind] && <span className="text-slate-500">· {KIND[q.kind]}</span>}
      </p>
      <p className="leading-relaxed font-medium whitespace-pre-line text-slate-900">{q.prompt}</p>
      {q.options.length > 0 && (
        <ol className="grid gap-1.5 text-sm sm:grid-cols-2">
          {q.options.map((o, i) => (
            <li key={i} className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
              <span className="mr-1 font-semibold">({String.fromCharCode(97 + i)})</span> {o}
            </li>
          ))}
        </ol>
      )}
      {q.hasFigure && (
        <p className="text-xs text-slate-500">This question had a figure in the exam paper; it&apos;s described in square brackets.</p>
      )}
      {q.answer && (
        <div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
          >
            {open ? "Hide the answer" : "Show the answer"}
          </button>
          {open && (
            <div className="mt-3 flex flex-col gap-2 rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-200">
              <p className="text-xs font-semibold text-emerald-800">Answer</p>
              <p className="whitespace-pre-line text-slate-800">{q.answer}</p>
              {q.markingPoints.length > 0 && (
                <>
                  <p className="pt-1 text-xs font-semibold text-emerald-800">How the marks are given</p>
                  <ul className="flex flex-col gap-1 text-sm">
                    {q.markingPoints.map((p, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="w-8 shrink-0 font-semibold text-emerald-700">{marksText(p.marks)}</span>
                        <span className="text-slate-700">{p.point}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </li>
  );
}

/** The past board questions of one section (or the whole chapter), with years and marks. */
export function BoardQuestionsView({
  title,
  sections,
  answersLocked = false,
}: {
  title: string;
  sections: Array<{ key: string; title: string | null; groups: BoardGroup[] }>;
  /** Model answers are part of the paid plan (the questions stay visible). */
  answersLocked?: boolean;
}) {
  const total = sections.reduce((n, s) => n + s.groups.length, 0);
  const allYears = useMemo(
    () => [...new Set(sections.flatMap((s) => s.groups.flatMap((g) => g.asked.map((a) => a.year))))].sort((a, b) => a - b),
    [sections],
  );
  return (
    <section className="flex flex-col gap-4" aria-labelledby="board-title">
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-amber-700 uppercase">
          <Icon name="star" className="h-4 w-4" /> Past board exam questions
        </p>
        <h1 id="board-title" className="text-2xl font-bold leading-tight sm:text-3xl">
          {title}
        </h1>
        <p className="text-sm text-slate-600">
          {total} {total === 1 ? "question" : "questions"} from CBSE board exams
          {allYears.length > 0 && ` (${allYears[0] === allYears[allYears.length - 1] ? allYears[0] : `${allYears[0]} to ${allYears[allYears.length - 1]}`})`}.          {answersLocked ? (
            <>
              {" "}Model answers are part of the SmartTutor plan.{" "}
              <a href="/pricing" className="font-semibold text-brand-700 underline">
                See the plan
              </a>
            </>
          ) : (
            " Try each one before you open the answer."
          )}
        </p>
      </div>
      {sections.map((s) => (
        <div key={s.key} className="flex flex-col gap-3">
          {s.title && <h2 className="pt-2 text-lg font-semibold">{s.title}</h2>}
          <ol className="flex flex-col gap-3">
            {s.groups.map((g) => (
              <QuestionCard key={g.question.id} group={g} />
            ))}
          </ol>
        </div>
      ))}
      <p className="text-xs text-slate-500">
        Source: Central Board of Secondary Education (CBSE), board examination question papers and marking schemes, cbse.gov.in.
        Questions are reproduced for practice; figures from the papers are described in words.
      </p>
    </section>
  );
}
