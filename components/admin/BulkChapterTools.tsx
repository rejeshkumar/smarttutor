"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  addChapterKeyTerms,
  addSectionQuizQuestions,
  draftChapterFromPdf,
  ensureChapter,
  recordChapterPdf,
} from "@/app/admin/actions";
import {
  TEXTBOOK_BUCKET,
  chapterNumberFromFileName,
  chapterPdfPath,
  ncertBookPart,
  ncertSubjectMismatch,
  pdfFileProblem,
  planChapterNumbers,
  QUIZ_POOL_TARGET,
} from "@/lib/admin/validation";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { primaryButton, secondaryButton } from "./fields";
import { illustrateChapter, illustrateSummary } from "./illustrate";
import { addChapterPractice, practiceSummary } from "./practice";
import { makeChapterSummary } from "@/app/admin/summary-actions";
import { isMathsSubject } from "@/lib/exam/subject-style";

type Chapter = {
  id: string;
  number: number;
  title: string;
  hasPdf: boolean;
  aiDrafted: boolean;
  pagesWithoutVisual: number;
  hasSections: boolean;
  hasSummary: boolean;
};
type Line = { label: string; state: "waiting" | "working" | "done" | "error"; note?: string };

const ICON: Record<Line["state"], string> = { waiting: "○", working: "…", done: "✓", error: "✗" };

/**
 * Subject-level shortcuts: upload many chapter PDFs at once (matched to chapters by the number
 * in each file name) and draft every chapter with AI, one after another. Drafts stay unpublished.
 */
export function BulkChapterTools({
  subjectId,
  subjectName,
  chapters,
  aiLabel,
}: {
  subjectId: string;
  /** Used to refuse an NCERT file from another subject's book (jemh… on Science). */
  subjectName: string;
  chapters: Chapter[];
  aiLabel: string | null;
}) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([]);
  // Files from Part II (or later) of an NCERT book wait here until the admin confirms which
  // chapter their file 01 is, because NCERT restarts file numbers in each part.
  const [laterPart, setLaterPart] = useState<{ files: File[]; start: string } | null>(null);
  const [busy, startWork] = useTransition();
  const toDraft = chapters.filter((c) => c.hasPdf && !c.aiDrafted);
  const toIllustrate = chapters.filter((c) => c.hasPdf && c.pagesWithoutVisual > 0);
  const withLessons = chapters.filter((c) => c.hasSections);
  const withoutSummary = withLessons.filter((c) => !c.hasSummary);

  function update(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  }

  function pickFiles(files: File[]) {
    if (!files.some((f) => (ncertBookPart(f.name) ?? 1) >= 2)) {
      uploadAll(files, null);
      return;
    }
    // Guess: the first chapter without a PDF that comes after any Part I files in this pick.
    const after = Math.max(0, ...files.map((f) => (ncertBookPart(f.name) === 1 ? chapterNumberFromFileName(f.name) ?? 0 : 0)));
    const guess = chapters.filter((c) => !c.hasPdf && c.number > after).sort((a, b) => a.number - b.number)[0]?.number;
    setLaterPart({ files, start: String(guess ?? after + 1) });
  }

  function uploadAll(files: File[], laterPartStart: number | null) {
    const numbers = planChapterNumbers(
      files.map((f) => f.name),
      laterPartStart,
    );
    const plan = files
      .map((file, i) => ({ file, number: numbers[i] }))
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
        const problem =
          ncertSubjectMismatch(file.name, subjectName) ??
          (number ? pdfFileProblem(file) : "Skipped: not a chapter (no chapter number in the file name).");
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

  function practiceAll() {
    const list = withLessons.filter((c) => c.hasPdf);
    setLines(list.map((c) => ({ label: `Chapter ${c.number} · ${c.title}`, state: "waiting" as const })));
    startWork(async () => {
      for (const [i, c] of list.entries()) {
        update(i, { state: "working", note: "Writing worked examples, about a minute per section" });
        const result = await addChapterPractice(c.id, (saved, remaining) =>
          update(i, { note: `Writing worked examples, ${saved} pages so far, ${remaining} sections to go` }),
        );
        update(i, { state: result.error ? "error" : "done", note: practiceSummary(result) });
        if (result.error && /credit|billing|quota/i.test(result.error)) break;
      }
      router.refresh();
    });
  }

  function summariesAll() {
    setLines(withoutSummary.map((c) => ({ label: `Chapter ${c.number} · ${c.title}`, state: "waiting" as const })));
    startWork(async () => {
      for (const [i, c] of withoutSummary.entries()) {
        update(i, { state: "working", note: "Writing the summary sheet, usually under a minute" });
        const form = new FormData();
        form.set("chapterId", c.id);
        const result = await makeChapterSummary({}, form);
        update(i, result.error ? { state: "error", note: result.error } : { state: "done", note: result.message });
        if (result.error && /credit|billing|quota/i.test(result.error)) break;
      }
      router.refresh();
    });
  }

  function studyAidsAll() {
    setLines(withLessons.map((c) => ({ label: `Chapter ${c.number} · ${c.title}`, state: "waiting" as const })));
    startWork(async () => {
      for (const [i, c] of withLessons.entries()) {
        const form = new FormData();
        form.set("chapterId", c.id);
        update(i, { state: "working", note: "Finding key words" });
        const words = await addChapterKeyTerms({}, form);
        update(i, { note: "Writing quick-check questions" });
        const quiz = await addSectionQuizQuestions({}, form);
        const notes = [words.error ?? words.message, quiz.error ?? quiz.message].filter(Boolean).join(" ");
        update(i, { state: words.error || quiz.error ? "error" : "done", note: notes });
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
        NCERT files, <code>iesc107.pdf</code> is chapter 7; for Part II files you&apos;ll be asked where they start); missing chapters are added as &quot;Chapter N&quot; for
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
            if (files.length) pickFiles(files);
          }}
        />
      </label>
      {laterPart && (
        <form
          className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const start = Number(laterPart.start);
            if (!Number.isInteger(start) || start < 1 || start > 99) return;
            setLaterPart(null);
            uploadAll(laterPart.files, start);
          }}
        >
          <p>
            Some of these files are from a later part of the book (for example <code>iemh201.pdf</code> is Part II).
            NCERT starts their file numbers again at 01, so tell us which chapter file 01 is.
          </p>
          <label className="flex flex-wrap items-center gap-2 font-medium">
            File 01 is chapter
            <input
              type="number"
              min={1}
              max={99}
              required
              value={laterPart.start}
              onChange={(e) => setLaterPart({ ...laterPart, start: e.target.value })}
              className="w-20 rounded-md border border-slate-300 px-2 py-1"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={primaryButton}>
              Upload {laterPart.files.length} files
            </button>
            <button type="button" className={secondaryButton} onClick={() => setLaterPart(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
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
      {aiLabel && withLessons.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            className={secondaryButton}
            onClick={() => {
              if (
                window.confirm(
                  `Add key words and quick-check questions to ${withLessons.length} chapters with ${aiLabel}? Keep this page open until it finishes.`,
                )
              ) {
                studyAidsAll();
              }
            }}
          >
            Add key words and quick checks to all chapters
          </button>
          <span className="text-xs text-slate-500">
            Fills in pages without key words and sections with fewer than {QUIZ_POOL_TARGET} questions. Key words show to learners
            straight away; new questions stay drafts until you publish each chapter.
          </span>
        </div>
      ) : null}
      {aiLabel && withLessons.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy || withoutSummary.length === 0}
            className={secondaryButton}
            onClick={() => {
              if (
                window.confirm(
                  `Make summary sheets for ${withoutSummary.length} chapters with ${aiLabel}? It takes under a minute per chapter; keep this page open until it finishes.`,
                )
              ) {
                summariesAll();
              }
            }}
          >
            Make summary sheets for all chapters
          </button>
          <span className="text-xs text-slate-500">
            {withoutSummary.length === 0
              ? "Every chapter with lessons has a summary sheet."
              : `${withoutSummary.length} chapters with lessons have no summary sheet yet. Each is written from the chapter's lessons as a draft; publish each one on its chapter page.`}
          </span>
        </div>
      ) : null}
      {aiLabel && isMathsSubject(subjectName) && withLessons.some((c) => c.hasPdf) ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            className={secondaryButton}
            onClick={() => {
              if (
                window.confirm(
                  `Add worked examples, your-turn problems, common mistakes and practice to every chapter with ${aiLabel}? It takes about a minute per section; keep this page open until it finishes.`,
                )
              ) {
                practiceAll();
              }
            }}
          >
            Add worked examples to all chapters
          </button>
          <span className="text-xs text-slate-500">
            Fills in sections that have no worked examples yet. New pages are drafts after each section&apos;s teaching
            pages; learners see them once you publish each chapter.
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
