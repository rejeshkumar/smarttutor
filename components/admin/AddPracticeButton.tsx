"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { secondaryButton } from "./fields";
import { addChapterPractice, practiceSummary } from "./practice";

/** Maths chapters: "Add worked examples with AI", two sections per request, with progress. */
export function AddPracticeButton({ chapterId, todo, total }: { chapterId: string; todo: number; total: number }) {
  const router = useRouter();
  const [busy, startWork] = useTransition();
  const [progress, setProgress] = useState<string | null>(null);
  const [result, setResult] = useState<{ error: boolean; text: string } | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3" aria-busy={busy}>
      <button
        type="button"
        className={secondaryButton}
        disabled={busy || todo === 0}
        onClick={() => {
          setResult(null);
          setProgress(`Writing worked examples and practice (0 of ${todo} sections done, about a minute each). Keep this page open.`);
          startWork(async () => {
            const r = await addChapterPractice(chapterId, (saved, remaining) =>
              setProgress(
                `Writing worked examples and practice (${todo - remaining} of ${todo} sections done, ${saved} pages so far). Keep this page open.`,
              ),
            );
            setProgress(null);
            setResult({ error: Boolean(r.error), text: practiceSummary(r) });
            router.refresh();
          });
        }}
      >
        Add worked examples with AI
      </button>
      <span className="text-xs text-slate-500">
        {todo === 0
          ? "Every section has worked examples. To have a section's written again, delete its worked-example pages."
          : `${todo} of ${total} sections have no worked examples yet. Each gets two worked examples solved step by step, a "your turn" problem, a common mistake and three practice problems, as drafts after its teaching pages.`}
      </span>
      {busy && progress && (
        <p role="status" className="basis-full text-sm text-slate-600">
          {progress}
        </p>
      )}
      {!busy && result && (
        <p role={result.error ? "alert" : "status"} className={`basis-full text-sm ${result.error ? "text-red-700" : "text-green-700"}`}>
          {result.text}
        </p>
      )}
    </div>
  );
}
