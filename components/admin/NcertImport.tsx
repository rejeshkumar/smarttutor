"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { importNcertBook, importNcertChapterPdf } from "@/app/admin/ncert-actions";
import { primaryButton, secondaryButton } from "./fields";

type Line = { label: string; state: "waiting" | "working" | "done" | "error"; note?: string };
const ICON: Record<Line["state"], string> = { waiting: "○", working: "…", done: "✓", error: "✗" };

/**
 * Imports one NCERT book: creates its subject as a Draft with every chapter titled, then has the
 * server download each chapter PDF from ncert.nic.in, one after another. Safe to run again: it
 * only adds chapters and PDFs that are missing.
 */
export function NcertImport({
  bookKey,
  buttonLabel,
  chapterTitles,
  secondary = false,
}: {
  bookKey: string;
  buttonLabel: string;
  chapterTitles: Record<number, string>;
  secondary?: boolean;
}) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([]);
  const [status, setStatus] = useState<{ error?: string; subjectId?: string; summary?: string }>({});
  const [busy, startWork] = useTransition();

  function update(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  }

  function run() {
    setLines([]);
    setStatus({});
    startWork(async () => {
      const book = await importNcertBook(bookKey);
      if (!book.subjectId || book.error) {
        setStatus({ error: book.error, subjectId: book.subjectId });
        return;
      }
      const numbers = book.chapters ?? [];
      setStatus({ subjectId: book.subjectId, summary: book.created ? "Added the subject as a Draft." : undefined });
      setLines(numbers.map((n) => ({ label: `Chapter ${n} · ${chapterTitles[n] ?? ""}`, state: "waiting" as const })));
      let saved = 0;
      for (const [i, n] of numbers.entries()) {
        update(i, { state: "working", note: "Downloading from NCERT" });
        const result = await importNcertChapterPdf(book.subjectId, n);
        if (result.ok) saved++;
        update(i, result.error ? { state: "error", note: result.error } : { state: "done", note: result.message });
      }
      setStatus((s) => ({
        ...s,
        summary: [
          s.summary,
          numbers.length === 0 ? "Every chapter already has its PDF." : `${saved} of ${numbers.length} chapter PDFs saved.`,
        ]
          .filter(Boolean)
          .join(" "),
      }));
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={run} disabled={busy} className={secondary ? secondaryButton : primaryButton}>
          {busy ? "Importing…" : buttonLabel}
        </button>
        {status.subjectId && !busy && (
          <Link href={`/admin/subjects/${status.subjectId}`} className="text-sm font-medium text-brand-700 underline">
            Open the subject →
          </Link>
        )}
      </div>
      {status.error && (
        <p role="alert" className="text-sm text-red-700">
          {status.error}
        </p>
      )}
      {status.summary && !busy && <p className="text-sm text-slate-600">{status.summary}</p>}
      {lines.length > 0 && (
        <ul aria-live="polite" className="flex flex-col gap-1 text-sm">
          {lines.map((l, i) => (
            <li key={i} className={l.state === "error" ? "text-red-700" : l.state === "done" ? "text-green-800" : "text-slate-700"}>
              <span aria-hidden className="mr-2 inline-block w-4">
                {ICON[l.state]}
              </span>
              {l.label}
              {l.note && <span className="ml-2 text-slate-500">{l.note}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
