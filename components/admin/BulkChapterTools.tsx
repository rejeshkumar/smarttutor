"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { draftChapterFromPdf, ensureChapter, recordChapterPdf } from "@/app/admin/actions";
import { TEXTBOOK_BUCKET, chapterNumberFromFileName, chapterPdfPath, pdfFileProblem } from "@/lib/admin/validation";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { primaryButton, secondaryButton } from "./fields";
import { illustrateChapter, illustrateSummary } from "./illustrate";

type Chapter = {
  id: string;
  number: number;
  title: string;
  hasPdf: boolean;
  aiDrafted: boolean;
  pagesWithoutVisual: number;
};
type Line = { label: string; state: "waiting" | "working" | "done" | "error"; note?: string };

const ICON: Record<Line["state"], string> = { waiting: "○", working: "…", done: "✓", error: "✗" };

/**
 * Subject-level shortcuts: upload many chapter PDFs at once (matched to chapters by the number
 * in each file name) and draft every chapter with AI, one after another. Drafts stay unpublished.
 */
export function BulkChapterTools({
  subjectId,
  chapters,
  aiLabel,
}: {
  subjectId: string;
  chapters: Chapter[];
  aiLabel: string | null;
}) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, startWork] = useTransition();
  const toDraft = chapters.filter((c) => c.hasPdf && !c.aiDrafted);
  const toIllustrate = chapters.filter((c) => c.hasPdf && c.pagesWithoutVisual > 0);

  function update(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  }

  function uploadAll(files: File[]) {
    const plan = files
      .map((file) => ({ file, number: chapterNumberFromFileName(file.name) }))
      .sort((a, b) => (a.number ?? 999) - (b.number ?? 999));
    setLines(
      plan.map(({ file, number }) => ({
        label: number ? `Chapter ${number} · ${file.name}` : file.name,
        state: "waiting" as const,
      })),
    );
    startWork(async () => {
      const supabase = createBrowserSupabase();
      for (const [i, { file, number }] of plan.entries()) {
        const problem = number ? pdfFileProblem(file) : "Skipped: no chapter number in the file name.";
        if (problem) {
          update(i, { state: "error", note: problem });
          continue;
        }
        update(i, { state: "working" });
        const chapter = await ensureChapter(subjectId, number!);
        if (!chapter.chapterId) {
          update(i, { state: "error", note: chapter.error });
          continue;
        }
        const path = chapterPdfPath(chapter.chapterId, file.name);
        const { error } = await supabase.storage
          .from(TEXTBOOK_BUCKET)
          .upload(path, file, { contentType: "application/pdf", upsert: false });
        if (error) {
          update(i, { state: "error", note: `Upload failed: ${error.message}` });
          continue;
        }
        const form = new FormData();
        form.set("chapterId", chapter.chapterId);
        form.set("path", path);
        form.set("fileName", file.name);
        form.set("size", String(file.size));
        const result = await recordChapterPdf({}, form);
        update(i, result.error ? { state: "error", note: result.error } : { state: "done", note: "Uploaded" });
      }
      router.refresh();
    });
  }

  function draftAll() {
    setLines(toDraft.map((c) => ({ label: `Chapter ${c.number} · ${c.title}`, state: "waiting" as const })));
    startWork(async () => {
      for (const [i, c] of toDraft.entries()) {
        update(i, { state: "working", note: "Drafting, usually one to three minutes" });
        const form = new FormData();
        form.set("chapterId", c.id);
        const result = await draftChapterFromPdf({}, form);
        update(i, result.error ? { state: "error", note: result.error } : { state: "done", note: result.message });
      }
      router.refresh();
    });
  }

  function illustrateAll() {
    setLines(toIllustrate.map((c) => ({ label: `Chapter ${c.number} · ${c.title}`, state: "waiting" as const })));
    startWork(async () => {
      for (const [i, c] of toIllustrate.entries()) {
        update(i, { state: "working", note: "Drawing diagrams, usually one to two minutes" });
        const result = await illustrateChapter(c.id, (saved, remaining) =>
          update(i, { note: `Drawing diagrams, ${saved} of ${saved + remaining} pages done` }),
        );
        update(i, { state: result.error ? "error" : "done", note: illustrateSummary(result) });
      }
      router.refresh();
    });
  }

  return (
    <section aria-labelledby="bulk" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
      <h2 id="bulk" className="text-lg font-semibold">
        Whole book
      </h2>
      <p className="text-sm text-slate-600">
        Pick all the chapter PDFs at once. Each file goes to the chapter with the number at the end of its name (for
        NCERT files, <code>iesc107.pdf</code> is chapter 7); missing chapters are added as &quot;Chapter N&quot; for
        you to rename.
      </p>
      <label className="flex flex-wrap items-center gap-3 text-sm font-medium">
        <span className={secondaryButton}>Upload chapter PDFs…</span>
        <input
          type="file"
          multiple
          accept="application/pdf,.pdf"
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) uploadAll(files);
          }}
        />
      </label>
      {aiLabel ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy || toDraft.length === 0}
            className={primaryButton}
            onClick={() => {
              if (window.confirm(`Draft ${toDraft.length} chapters with ${aiLabel}? Keep this page open until it finishes.`)) {
                draftAll();
              }
            }}
          >
            Draft all chapters with AI
          </button>
          <span className="text-xs text-slate-500">
            {toDraft.length === 0
              ? "Every chapter with a PDF already has AI drafts."
              : `${toDraft.length} chapters have a PDF and no AI drafts yet. Everything is saved as a draft.`}
          </span>
        </div>
      ) : null}
      {aiLabel && toIllustrate.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            className={secondaryButton}
            onClick={() => {
              if (window.confirm(`Add AI diagrams to ${toIllustrate.length} chapters with ${aiLabel}? Keep this page open until it finishes.`)) {
                illustrateAll();
              }
            }}
          >
            Add diagrams to all chapters
          </button>
          <span className="text-xs text-slate-500">
            {toIllustrate.length} chapters have lesson pages without a picture. Only pictures are added; text and publish
            status stay as they are.
          </span>
        </div>
      ) : null}
      {!aiLabel && (
        <p className="text-sm text-amber-800">
          AI drafting isn&apos;t switched on yet. Add a <code>GEMINI_API_KEY</code> environment variable in Vercel, then
          redeploy.
        </p>
      )}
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
