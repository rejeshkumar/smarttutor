"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { startGuessPaper } from "@/app/papers/actions";
import { Icon } from "@/components/ui/Icon";

export type GuessRow = {
  number: number;
  title: string;
  questions: number;
  /** A try that isn't handed in yet. */
  open: { id: string; started: boolean } | null;
  /** The newest try that was handed in; score is null until it is marked. */
  done: { id: string; score: string | null } | null;
};

const action = "inline-flex min-h-11 shrink-0 items-center rounded-xl px-4 text-sm font-semibold";
const solid = `${action} bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60`;
const quiet = `${action} text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50 disabled:opacity-60`;

/** The class's guess papers: sit each in full, or practise all their questions by chapter. */
export function GuessPapersCard({
  studentId,
  subjectId,
  forChild,
  papers,
}: {
  studentId: string;
  subjectId: string;
  /** A parent setting papers for a child with their own login. */
  forChild: boolean;
  papers: GuessRow[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function start(number: number) {
    setBusy(number);
    setError(null);
    const result = await startGuessPaper({ studentId, subjectId, number }).catch(() => ({
      ok: false as const,
      error: "Couldn't open the paper. Check your connection and try again.",
    }));
    if (result.ok) {
      router.push(`/papers/${result.id}`);
      return;
    }
    setBusy(null);
    setError(result.error);
  }

  return (
    <section aria-labelledby="guess-heading" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-1 p-4 sm:p-5">
        <h2 id="guess-heading" className="text-lg font-bold">
          Most expected: {papers.length} Science guess {papers.length === 1 ? "paper" : "papers"}
        </h2>
        <p className="text-sm text-slate-600">
          Likely questions for the board exam, set like the real paper. They are predictions, so revise every chapter too.
        </p>
        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}
      </div>
      <ul>
        {papers.map((p) => (
          <li key={p.number} className="flex items-center gap-3 border-t border-slate-100 px-4 py-2.5 sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{p.title}</span>
              <span className="block text-xs text-slate-500">
                {p.open?.started ? "Started" : p.done ? (p.done.score ?? "Handed in, not marked yet") : `${p.questions} questions · 80 marks · 3 h`}
              </span>
            </span>
            {p.open ? (
              <Link href={`/papers/${p.open.id}`} className={solid} aria-label={`${p.open.started ? "Continue" : "Open"} ${p.title}`}>
                {p.open.started ? "Continue" : "Open"}
              </Link>
            ) : p.done ? (
              <>
                <Link href={`/papers/${p.done.id}`} className={quiet} aria-label={`${p.done.score ? "See" : "Mark"} ${p.title}`}>
                  {p.done.score ? "See" : "Mark it"}
                </Link>
                {p.done.score && (
                  <button type="button" onClick={() => start(p.number)} disabled={busy !== null} className={quiet} aria-label={`Sit ${p.title} again`}>
                    {busy === p.number ? "Opening…" : "Sit again"}
                  </button>
                )}
              </>
            ) : (
              <button type="button" onClick={() => start(p.number)} disabled={busy !== null} className={quiet} aria-label={`${forChild ? "Set" : "Start"} ${p.title}`}>
                {busy === p.number ? "Opening…" : forChild ? "Set" : "Start"}
              </button>
            )}
          </li>
        ))}
      </ul>
      <Link
        href={`/papers/guess?student=${studentId}`}
        className="flex min-h-13 items-center justify-between gap-3 border-t border-slate-200 bg-brand-50 px-4 py-3 font-semibold text-brand-700 sm:px-5"
      >
        Practise these questions by chapter
        <Icon name="chevronRight" className="h-5 w-5" />
      </Link>
    </section>
  );
}
