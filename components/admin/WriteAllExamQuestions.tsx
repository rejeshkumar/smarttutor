"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addChapterExamQuestions } from "@/app/admin/exam-actions";
import { primaryButton } from "./fields";

type Line = { label: string; state: "waiting" | "working" | "done" | "error"; note?: string };
const ICON: Record<Line["state"], string> = { waiting: "○", working: "…", done: "✓", error: "✗" };

/** Writes written exam questions for every chapter that needs them, one chapter at a time. */
export function WriteAllExamQuestions({
  chapters,
  aiLabel,
}: {
  chapters: Array<{ id: string; number: number; title: string }>;
  aiLabel: string;
}) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, startWork] = useTransition();

  function run() {
    setLines(chapters.map((c) => ({ label: `Chapter ${c.number} · ${c.title}`, state: "waiting" as const })));
    startWork(async () => {
      for (const [i, c] of chapters.entries()) {
        setLines((prev) => prev.map((l, j) => (j === i ? { ...l, state: "working" } : l)));
        const form = new FormData();
        form.set("chapterId", c.id);
        const r = await addChapterExamQuestions({}, form).catch(() => ({ error: "Failed. Try this chapter again." }) as { error: string; message?: string });
        setLines((prev) => prev.map((l, j) => (j === i ? { ...l, state: r.error ? "error" : "done", note: r.error ?? r.message } : l)));
      }
      router.refresh();
    });
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          className={primaryButton}
          onClick={() => {
            if (window.confirm(`Write written questions for ${chapters.length} chapters with ${aiLabel}? Keep this page open until it finishes.`)) run();
          }}
        >
          {chapters.length === 1 ? "Write for this chapter with AI" : `Write for all ${chapters.length} chapters with AI`}
        </button>
        <span className="text-xs text-slate-500">
          Up to 6 two-mark, 5 three-mark and 4 four-mark questions per chapter, each with a model answer and marking points.
          They stay drafts until you publish them.
        </span>
      </div>
      {lines.length > 0 && (
        <ol className="flex flex-col gap-1 rounded-lg bg-slate-50 p-3 text-sm" aria-live="polite">
          {lines.map((l, i) => (
            <li key={i} className={l.state === "error" ? "text-red-700" : l.state === "done" ? "text-green-800" : ""}>
              <span aria-hidden className="mr-2 inline-block w-4">
                {ICON[l.state]}
              </span>
              {l.label}
              {l.note && <span className="text-slate-600"> · {l.note}</span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
