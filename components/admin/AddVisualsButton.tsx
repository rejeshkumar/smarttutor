"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { secondaryButton } from "./fields";
import { illustrateChapter, illustrateSummary } from "./illustrate";

/** "Add diagrams with AI" for one chapter: draws a few pages per request and shows progress. */
export function AddVisualsButton({ chapterId, missing, total }: { chapterId: string; missing: number; total: number }) {
  const router = useRouter();
  const [busy, startWork] = useTransition();
  const [progress, setProgress] = useState<string | null>(null);
  const [result, setResult] = useState<{ error: boolean; text: string } | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3" aria-busy={busy}>
      <button
        type="button"
        className={secondaryButton}
        disabled={busy}
        onClick={() => {
          setResult(null);
          setProgress(`Drawing icons, diagrams and animations (0 of ${missing} pages done). Keep this page open.`);
          startWork(async () => {
            const r = await illustrateChapter(chapterId, (saved, remaining) =>
              setProgress(
                `Drawing icons, diagrams and animations (${saved} of ${saved + remaining} pages done). Keep this page open.`,
              ),
            );
            setProgress(null);
            setResult({ error: Boolean(r.error), text: illustrateSummary(r) });
            router.refresh();
          });
        }}
      >
        Add diagrams with AI
      </button>
      <span className="text-xs text-slate-500">
        {missing} of {total} lesson pages have no picture yet. Only the picture is added; the text and publish status
        stay as they are.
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
