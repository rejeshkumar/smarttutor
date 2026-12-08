"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { checkChapterQuestions } from "@/app/admin/actions";
import { secondaryButton } from "./fields";

type Line = { label: string; state: "waiting" | "working" | "done" | "error"; note?: string };
const ICON: Record<Line["state"], string> = { waiting: "○", working: "…", done: "✓", error: "✗" };

/** Runs the AI question check over every chapter that has drafts, one chapter at a time. */
export function CheckAllQuestions({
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
        const r = await checkChapterQuestions({}, form);
        setLines((prev) =>
          prev.map((l, j) => (j === i ? { ...l, state: r.error ? "error" : "done", note: r.error ?? r.message } : l)),
        );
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
          className={secondaryButton}
          onClick={() => {
            if (window.confirm(`Check the draft questions in ${chapters.length} chapters with ${aiLabel}? Keep this page open until it finishes.`)) run();
          }}
        >
          Check all chapters with AI
        </button>
        <span className="text-xs text-slate-500">
          Rejects questions about the book&apos;s design, trivia, and wrong or unclear answers, and says why. Nothing is
          published; you can move any of them back.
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
