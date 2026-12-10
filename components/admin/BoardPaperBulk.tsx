"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { matchBoardPaperToSections, readBoardPaperWithAi } from "@/app/admin/board-actions";
import { primaryButton, secondaryButton } from "./fields";

type Line = { label: string; state: "waiting" | "working" | "done" | "error"; note?: string };
const ICON: Record<Line["state"], string> = { waiting: "○", working: "…", done: "✓", error: "✗" };

/** Runs the AI over several papers, one at a time, showing progress for each. */
export function BoardPaperBulk({
  papers,
  mode,
  aiLabel,
}: {
  papers: Array<{ id: string; label: string }>;
  mode: "read" | "match";
  aiLabel: string;
}) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, startWork] = useTransition();
  const action = mode === "read" ? readBoardPaperWithAi : matchBoardPaperToSections;

  function run() {
    setLines(papers.map((p) => ({ label: p.label, state: "waiting" as const })));
    startWork(async () => {
      for (const [i, p] of papers.entries()) {
        setLines((prev) => prev.map((l, j) => (j === i ? { ...l, state: "working" } : l)));
        const form = new FormData();
        form.set("paperId", p.id);
        const r = await action({}, form).catch(() => ({ error: "Failed. Try this paper again." }) as { error: string; message?: string });
        setLines((prev) => prev.map((l, j) => (j === i ? { ...l, state: r.error ? "error" : "done", note: r.error ?? r.message } : l)));
      }
      router.refresh();
    });
  }

  const label =
    mode === "read"
      ? `Read ${papers.length === 1 ? "1 new paper" : `all ${papers.length} new papers`} with AI`
      : `Match ${papers.length === 1 ? "1 paper" : `${papers.length} papers`} to sections`;
  const confirm =
    mode === "read"
      ? `Read ${papers.length} papers with ${aiLabel}? Each takes 1 to 3 minutes. Keep this page open until it finishes.`
      : `Match the questions without a section in ${papers.length} papers to the book's sections with ${aiLabel}?`;

  return (
    <div className="flex flex-col gap-2">
      <div>
        <button
          type="button"
          disabled={busy}
          className={mode === "read" ? primaryButton : secondaryButton}
          onClick={() => {
            if (window.confirm(confirm)) run();
          }}
        >
          {busy ? "Working…" : label}
        </button>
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
    </div>
  );
}
