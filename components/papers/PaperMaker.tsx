"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { makePaper } from "@/app/papers/actions";
import { Icon } from "@/components/ui/Icon";
import { WhileYouWait } from "./WhileYouWait";
import { PAPER_SIZES, blueprintFor, type PaperLevel, type PaperSize } from "@/lib/papers/blueprint";
import { scienceMixSummary } from "@/lib/papers/science";

type Subject = {
  id: string;
  name: string;
  textbook: string;
  grade: string;
  style: "maths" | "science";
  chapters: Array<{ id: string; number: number; title: string }>;
};

const SIZE_NOTE: Record<PaperSize, string> = {
  25: "Unit test",
  50: "Half paper",
  80: "Full board paper",
};

/** Pick a subject, chapters, marks and (Class 10 Maths) Standard or Basic, then the AI sets a new paper. */
export function PaperMaker({ studentId, subjects }: { studentId: string; subjects: Subject[] }) {
  const router = useRouter();
  const [subjectId, setSubjectId] = useState(subjects[0].id);
  const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0];
  const [picked, setPicked] = useState<string[]>([]);
  const [marks, setMarks] = useState<PaperSize>(25);
  const [level, setLevel] = useState<PaperLevel>("standard");
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!busy) return;
    const started = Date.now();
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(id);
  }, [busy]);

  const all = picked.length === subject.chapters.length;
  const b = blueprintFor(marks);

  function toggle(id: string) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  }

  async function make() {
    if (picked.length === 0) {
      setError("Pick at least one chapter.");
      return;
    }
    setError(null);
    setSeconds(0);
    setBusy(true);
    const result = await makePaper({ studentId, subjectId: subject.id, chapterIds: picked, marks, level }).catch(() => ({
      ok: false as const,
      error: "Couldn't make the paper. Check your connection and try again.",
    }));
    if (result.ok) {
      router.push(`/papers/${result.id}`);
      return;
    }
    setBusy(false);
    setError(result.error);
  }

  if (busy) return <WhileYouWait marks={marks} seconds={seconds} style={subject.style} />;

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="make-heading">
      <h2 id="make-heading" className="text-lg font-bold">
        Make a new paper
      </h2>

      {subjects.length > 1 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-semibold">Subject</legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup">
            {subjects.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={s.id === subject.id}
                onClick={() => {
                  setSubjectId(s.id);
                  setPicked([]);
                }}
                className={`flex flex-col items-center rounded-xl border-2 px-2 py-2.5 ${
                  s.id === subject.id ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="font-bold">{s.name}</span>
                {s.textbook !== s.name && <span className="text-xs text-slate-500">{s.textbook}</span>}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <legend className="text-sm font-semibold">1. Chapters</legend>
          <button
            type="button"
            onClick={() => setPicked(all ? [] : subject.chapters.map((c) => c.id))}
            className="-my-2 min-h-11 px-2 text-sm font-medium text-brand-700 underline"
          >
            {all ? "Clear" : "Whole book"}
          </button>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {subject.chapters.map((c) => {
            const on = picked.includes(c.id);
            return (
              <li key={c.id}>
                <label
                  className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 text-sm transition ${
                    on ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input type="checkbox" checked={on} onChange={() => toggle(c.id)} className="h-5 w-5 accent-brand-600" />
                  <span className="flex-1">
                    <span className="font-semibold text-slate-500">{c.number}.</span> {c.title}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-semibold">2. Marks</legend>
        <div className="grid grid-cols-3 gap-2" role="radiogroup">
          {PAPER_SIZES.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={marks === m}
              onClick={() => setMarks(m)}
              className={`flex flex-col items-center rounded-xl border-2 px-2 py-2.5 ${
                marks === m ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <span className="text-lg font-bold">{m} marks</span>
              <span className="text-xs text-slate-500">
                {SIZE_NOTE[m]} · {blueprintFor(m).minutes >= 120 ? `${blueprintFor(m).minutes / 60} h` : `${blueprintFor(m).minutes} min`}
              </span>
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          {subject.style === "science"
            ? `Biology, Chemistry and Physics sections as on the board paper · ${scienceMixSummary(marks)}`
            : b.sections.map((s) => `${s.id}: ${s.count} × ${s.marks}`).join(" · ")}
          {picked.length > 1 ? " · marks shared between chapters by the CBSE weightage" : ""}
        </p>
      </fieldset>

      {subject.grade === "10" && subject.style === "maths" && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-semibold">3. Paper</legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup">
            {(
              [
                ["standard", "Standard", "Maths Standard (041)"],
                ["basic", "Basic", "Maths Basic (241)"],
              ] as const
            ).map(([value, label, note]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={level === value}
                onClick={() => setLevel(value)}
                className={`flex flex-col items-center rounded-xl border-2 px-2 py-2.5 ${
                  level === value ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="font-bold">{label}</span>
                <span className="text-xs text-slate-500">{note}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={make}
        className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700 sm:self-start"
      >
        Make my paper
        <Icon name="arrowRight" className="h-5 w-5" />
      </button>
    </section>
  );
}
