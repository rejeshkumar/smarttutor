"use client";
import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useMemo, useState } from "react";
import { saveHomeMarks } from "@/app/papers/actions";
import { formatMarks, type MarkingPoint } from "@/lib/exam/paper";

/**
 * Marking a paper's written answers at home, with no AI: beside each answer the learner (or a
 * parent) sees the model answer and gives every step of the marking scheme its marks. The marks are
 * kept on this device until they are saved, so closing the page loses nothing.
 */
type Given = Record<string, Array<number | null>>;
type Store = { given: Given; give: (id: string, step: number, marks: number) => void };
const MarkingContext = createContext<Store | null>(null);

type Question = { id: string; label: string; steps: number; marks: number };

export function HomeMarking({
  paperId,
  questions,
  initial,
  mcqScore,
  totalMarks,
  children,
}: {
  paperId: string;
  /** The answered written questions; blank answers get 0 on their own. */
  questions: Question[];
  /** Marks already saved, when they are being changed. */
  initial: Record<string, number[]> | null;
  mcqScore: number;
  totalMarks: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const backupKey = `st-home-marks-${paperId}`;
  const [given, setGiven] = useState<Given>(() =>
    Object.fromEntries(questions.map((q) => [q.id, Array.from({ length: q.steps }, (_, i) => initial?.[q.id]?.[i] ?? null)])),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Marks given earlier on this device but not saved yet.
  useEffect(() => {
    let kept: Given = {};
    try {
      kept = JSON.parse(localStorage.getItem(backupKey) ?? "{}");
    } catch {
      kept = {};
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage can only be read after the page has loaded
    setGiven((prev) => Object.fromEntries(Object.entries(prev).map(([id, steps]) => [id, kept[id]?.length === steps.length ? kept[id] : steps])));
  }, [backupKey]);

  const store = useMemo<Store>(
    () => ({
      given,
      give: (id, step, marks) =>
        setGiven((prev) => {
          const next = { ...prev, [id]: prev[id].map((m, i) => (i === step ? marks : m)) };
          localStorage.setItem(backupKey, JSON.stringify(next));
          return next;
        }),
    }),
    [given, backupKey],
  );

  const written = Object.values(given).flat().reduce<number>((n, m) => n + (m ?? 0), 0);
  const left = questions.filter((q) => given[q.id].some((m) => m === null));

  async function save() {
    if (left.length > 0) {
      setError(null);
      document.getElementById(`mark-${left[0].id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setBusy(true);
    setError(null);
    const marks = Object.fromEntries(Object.entries(given).map(([id, steps]) => [id, steps.map((m) => m ?? 0)]));
    const result = await saveHomeMarks(paperId, marks).catch(() => ({ ok: false as const, error: "Couldn't save the marks. Check your connection and try again." }));
    if (!result.ok) {
      setBusy(false);
      setError(result.error);
      return;
    }
    localStorage.removeItem(backupKey);
    router.replace(`/papers/${paperId}`);
    router.refresh();
    window.scrollTo({ top: 0 });
  }

  return (
    <MarkingContext value={store}>
      {children}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1 text-sm" aria-live="polite">
            <p className="font-semibold">
              {formatMarks(mcqScore + written)} / {totalMarks} so far
            </p>
            {error ? (
              <p className="text-rose-700">{error}</p>
            ) : (
              <p className="text-slate-600">
                {left.length > 0 ? `${left.length} ${left.length === 1 ? "answer" : "answers"} left to mark` : "All answers marked"}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="h-12 shrink-0 rounded-2xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? "Saving…" : left.length > 0 ? `Go to ${left[0].label}` : "Save the marks"}
          </button>
        </div>
      </div>
    </MarkingContext>
  );
}

/** Marks a step can get: none, a half, one ... up to its own marks. */
function choices(marks: number): number[] {
  return Array.from({ length: Math.round(marks * 2) + 1 }, (_, i) => i / 2);
}

const label = (m: number) => (m === 0.5 ? "½" : m % 1 ? `${Math.floor(m)}½` : String(m));

/** The marking steps of one answer, each with buttons for the marks it earned. */
export function HomeMarkSteps({ id, scheme }: { id: string; scheme: MarkingPoint[] }) {
  const store = use(MarkingContext);
  const given = store?.given[id];
  if (!store || !given) return null;
  return (
    <div id={`mark-${id}`} className="flex flex-col gap-3 rounded-xl bg-brand-50 p-3 ring-1 ring-brand-100">
      <p className="font-semibold text-slate-800">Is each step in your answer?</p>
      <ul className="flex flex-col gap-3">
        {scheme.map((p, i) => (
          <li key={i} className="flex flex-col gap-1.5">
            <p id={`step-${id}-${i}`} className="text-slate-800">
              {p.point}
            </p>
            <div role="radiogroup" aria-labelledby={`step-${id}-${i}`} className="flex flex-wrap gap-2">
              {choices(p.marks).map((m) => {
                const on = given[i] === m;
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={`${m} of ${p.marks} marks`}
                    onClick={() => store.give(id, i, m)}
                    className={`h-11 min-w-12 rounded-xl border-2 px-3 font-semibold ${
                      on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {label(m)}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
