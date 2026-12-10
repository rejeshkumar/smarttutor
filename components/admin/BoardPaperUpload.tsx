"use client";
import { unzipSync } from "fflate";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { recordBoardPaper } from "@/app/admin/board-actions";
import { MAX_PDF_BYTES, TEXTBOOK_BUCKET } from "@/lib/admin/validation";
import {
  BOARD_EXAM_LABEL,
  baseName,
  boardFilePath,
  defaultSets,
  findPapers,
  findSchemes,
  formatSetCode,
  schemeFor,
  type BoardExam,
  type PaperFile,
  type SchemeFile,
} from "@/lib/board/papers";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { Field, inputClass, primaryButton } from "./fields";

type Found = { papers: PaperFile[]; schemes: SchemeFile[]; bytes: Map<string, Uint8Array> };
type Line = { label: string; state: "waiting" | "working" | "done" | "error"; note?: string };
const ICON: Record<Line["state"], string> = { waiting: "○", working: "…", done: "✓", error: "✗" };

/** PDFs inside the chosen files: zips are opened in the browser, PDFs are taken as they are. */
async function pdfsIn(files: FileList | null): Promise<Map<string, Uint8Array>> {
  const out = new Map<string, Uint8Array>();
  for (const file of Array.from(files ?? [])) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (file.name.toLowerCase().endsWith(".zip")) {
      const entries = unzipSync(bytes, { filter: (f) => f.name.toLowerCase().endsWith(".pdf") && f.originalSize <= MAX_PDF_BYTES });
      for (const [name, data] of Object.entries(entries)) out.set(name, data);
    } else if (file.name.toLowerCase().endsWith(".pdf")) {
      out.set(file.name, bytes);
    }
  }
  return out;
}

/**
 * Add past board papers: choose CBSE's question-paper zip (or PDFs) for one year and, if you
 * have it, the marking-scheme zip. The browser finds the English sets, pairs each with its
 * region's marking scheme, and uploads the ticked ones straight to the private bucket.
 */
export function BoardPaperUpload({ subjectId, existing }: { subjectId: string; existing: string[] }) {
  const router = useRouter();
  const [year, setYear] = useState(new Date().getFullYear() - 1);
  const [exam, setExam] = useState<BoardExam>("main");
  const [paperFiles, setPaperFiles] = useState<FileList | null>(null);
  const [schemeFiles, setSchemeFiles] = useState<FileList | null>(null);
  const [found, setFound] = useState<Found | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [problem, setProblem] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, startWork] = useTransition();
  const done = new Set(existing);
  const key = (setCode: string) => `${year}|${exam}|${setCode}`;

  function look(papers: FileList | null, schemes: FileList | null) {
    setProblem(null);
    setFound(null);
    setLines([]);
    if (!papers?.length) return;
    startWork(async () => {
      try {
        const [paperPdfs, schemePdfs] = await Promise.all([pdfsIn(papers), pdfsIn(schemes)]);
        const list = findPapers([...paperPdfs.keys()]);
        if (list.length === 0) {
          setProblem("No English question papers found. Choose CBSE's question paper zip for one subject and year.");
          return;
        }
        const series = list[0].setCode.series;
        const schemeList = findSchemes([...schemePdfs.keys()], series);
        setFound({ papers: list, schemes: schemeList, bytes: new Map([...paperPdfs, ...schemePdfs]) });
        setPicked(defaultSets(list));
      } catch (e) {
        console.error(e);
        setProblem("Could not open those files. Check they are CBSE's zip or PDF files.");
      }
    });
  }

  function upload() {
    if (!found) return;
    const chosen = found.papers.filter((p) => picked.has(formatSetCode(p.setCode)) && !done.has(key(formatSetCode(p.setCode))));
    setLines(chosen.map((p) => ({ label: `${year} · set ${formatSetCode(p.setCode)}`, state: "waiting" })));
    startWork(async () => {
      const supabase = createBrowserSupabase();
      const uploaded = new Map<string, string>();
      const put = async (name: string) => {
        const have = uploaded.get(name);
        if (have) return have;
        const path = boardFilePath(subjectId, year, name);
        const bytes = found.bytes.get(name)!;
        const { error } = await supabase.storage
          .from(TEXTBOOK_BUCKET)
          .upload(path, new Blob([bytes as BlobPart], { type: "application/pdf" }), { contentType: "application/pdf", upsert: false });
        if (error) throw new Error(`Upload failed: ${error.message}`);
        uploaded.set(name, path);
        return path;
      };
      for (const [i, p] of chosen.entries()) {
        setLines((prev) => prev.map((l, j) => (j === i ? { ...l, state: "working" } : l)));
        try {
          const scheme = schemeFor(p.setCode, found.schemes);
          const paperPath = await put(p.name);
          const schemePath = scheme ? await put(scheme.name) : "";
          const form = new FormData();
          form.set("subjectId", subjectId);
          form.set("year", String(year));
          form.set("exam", exam);
          form.set("setCode", formatSetCode(p.setCode));
          form.set("paperPath", paperPath);
          form.set("paperFileName", baseName(p.name));
          form.set("schemePath", schemePath);
          form.set("schemeFileName", scheme ? baseName(scheme.name) : "");
          const r = await recordBoardPaper({}, form);
          setLines((prev) =>
            prev.map((l, j) =>
              j === i ? { ...l, state: r.error ? "error" : "done", note: r.error ?? (scheme ? "with marking scheme" : "no marking scheme") } : l,
            ),
          );
        } catch (e) {
          setLines((prev) => prev.map((l, j) => (j === i ? { ...l, state: "error", note: e instanceof Error ? e.message : "Failed" } : l)));
        }
      }
      router.refresh();
    });
  }

  const chosenCount = found ? found.papers.filter((p) => picked.has(formatSetCode(p.setCode)) && !done.has(key(formatSetCode(p.setCode)))).length : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Exam year">
          <input
            type="number"
            min={2000}
            max={2100}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className={`${inputClass} w-28`}
          />
        </Field>
        <Field label="Exam">
          <select value={exam} onChange={(e) => setExam(e.target.value as BoardExam)} className={inputClass}>
            {Object.entries(BOARD_EXAM_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Question papers (.zip or .pdf)">
          <input
            type="file"
            accept=".zip,.pdf,application/zip,application/pdf"
            multiple
            disabled={busy}
            onChange={(e) => {
              setPaperFiles(e.target.files);
              look(e.target.files, schemeFiles);
            }}
            className="text-sm file:mr-3 file:rounded-lg file:border file:border-slate-300 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium"
          />
        </Field>
        <Field label="Marking schemes (.zip or .pdf, optional)">
          <input
            type="file"
            accept=".zip,.pdf,application/zip,application/pdf"
            multiple
            disabled={busy}
            onChange={(e) => {
              setSchemeFiles(e.target.files);
              look(paperFiles, e.target.files);
            }}
            className="text-sm file:mr-3 file:rounded-lg file:border file:border-slate-300 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium"
          />
        </Field>
      </div>
      {busy && !found && <p className="text-sm text-slate-600">Opening the files…</p>}
      {problem && (
        <p role="alert" className="text-sm text-red-700">
          {problem}
        </p>
      )}
      {found && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium">
            {found.papers.length} English sets found. One set per region is ticked: sets of a region share most questions.
          </legend>
          <ul className="grid gap-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {found.papers.map((p) => {
              const code = formatSetCode(p.setCode);
              const scheme = schemeFor(p.setCode, found.schemes);
              const already = done.has(key(code));
              return (
                <li key={code}>
                  <label className="flex items-start gap-2 rounded-lg px-2 py-1 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      className="mt-1"
                      disabled={already || busy}
                      checked={already || picked.has(code)}
                      onChange={(e) =>
                        setPicked((prev) => {
                          const next = new Set(prev);
                          if (e.target.checked) next.add(code);
                          else next.delete(code);
                          return next;
                        })
                      }
                    />
                    <span>
                      <span className="font-medium">Set {code}</span>
                      <span className="block text-xs text-slate-500">
                        {already ? "Already added" : scheme ? `Marking scheme: ${baseName(scheme.name)}` : "No marking scheme found"}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={primaryButton} disabled={busy || chosenCount === 0} onClick={upload}>
              {busy && lines.length ? "Adding…" : `Add ${chosenCount} ${chosenCount === 1 ? "paper" : "papers"} for ${year}`}
            </button>
            <span className="text-xs text-slate-500">Only admins can open the files. Learners see the questions once you publish them.</span>
          </div>
        </fieldset>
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
    </div>
  );
}
