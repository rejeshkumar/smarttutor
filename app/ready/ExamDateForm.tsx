"use client";
import { useActionState, useState } from "react";
import { saveExamDate, type ExamDateState } from "./actions";

/** "Exam on 17 Feb 2027 · Change": opens a date box to set the learner's own date. */
export function ExamDateForm({
  studentId,
  subjectId,
  subject,
  date,
  source,
}: {
  studentId: string;
  subjectId: string;
  subject: string;
  date: string;
  source: "set" | "cbse" | "guess";
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ExamDateState, FormData>(async (prev, form) => {
    const r = await saveExamDate(prev, form);
    if (r.saved) setOpen(false);
    return r;
  }, {});
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 text-sm font-semibold text-brand-700 hover:underline">
        {source === "guess" ? "Set your exam date" : "Change date"}
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="studentId" value={studentId} />
      <input type="hidden" name="subjectId" value={subjectId} />
      <label className="sr-only" htmlFor={`exam-${subjectId}`}>
        {subject} exam date
      </label>
      <input
        id={`exam-${subjectId}`}
        type="date"
        name="date"
        defaultValue={date}
        required
        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
      />
      <button type="submit" disabled={pending} className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
        Save
      </button>
      {source === "set" && (
        <button type="submit" name="reset" value="1" formNoValidate disabled={pending} className="text-sm text-slate-600 underline">
          Use the default date
        </button>
      )}
      <button type="button" onClick={() => setOpen(false)} className="text-sm text-slate-600">
        Cancel
      </button>
      {state.error && <p className="w-full text-sm text-red-700">{state.error}</p>}
    </form>
  );
}
