"use client";
import { useActionState, useRef, useState, useTransition } from "react";
import { recordChapterPdf, removeChapterPdf, type ActionState } from "@/app/admin/actions";
import { TEXTBOOK_BUCKET, chapterPdfPath, pdfFileProblem } from "@/lib/admin/validation";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { dangerButton, primaryButton, secondaryButton } from "./fields";
import { Icon } from "@/components/ui/Icon";

type Current = { fileName: string; sizeBytes: number; uploadedAt: string; url: string | null } | null;

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Upload or replace a chapter's textbook PDF. The file goes from the browser straight to the
 * private Storage bucket (Storage policies allow only admins), then the server records it.
 */
export function ChapterPdfUpload({ chapterId, current }: { chapterId: string; current: Current }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const [uploading, startUpload] = useTransition();
  const [, removeAction, removing] = useActionState<ActionState, FormData>(async (prev, form) => {
    const result = await removeChapterPdf(prev, form);
    setMessage(result.error ? { kind: "error", text: result.error } : { kind: "ok", text: "PDF removed." });
    return result;
  }, {});

  function upload() {
    if (!file) return;
    const problem = pdfFileProblem(file);
    if (problem) {
      setMessage({ kind: "error", text: problem });
      return;
    }
    setMessage(null);
    startUpload(async () => {
      const path = chapterPdfPath(chapterId, file.name);
      const supabase = createBrowserSupabase();
      const { error } = await supabase.storage
        .from(TEXTBOOK_BUCKET)
        .upload(path, file, { contentType: "application/pdf", upsert: false });
      if (error) {
        setMessage({ kind: "error", text: `Upload failed: ${error.message}` });
        return;
      }
      const form = new FormData();
      form.set("chapterId", chapterId);
      form.set("path", path);
      form.set("fileName", file.name);
      form.set("size", String(file.size));
      const result = await recordChapterPdf({}, form);
      if (result.error) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      setMessage({ kind: "ok", text: "PDF uploaded." });
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {current ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 px-4 py-3 text-sm">
          <Icon name="file" className="h-4 w-4 text-slate-500" />
          <span className="font-medium">{current.fileName}</span>
          <span className="text-slate-500">
            {formatSize(current.sizeBytes)} · uploaded {new Date(current.uploadedAt).toLocaleDateString("en-IN")}
          </span>
          {current.url && (
            <a href={current.url} target="_blank" rel="noreferrer" className={secondaryButton}>
              Open PDF
            </a>
          )}
          <form
            action={removeAction}
            onSubmit={(e) => {
              if (!window.confirm("Remove this chapter's PDF?")) e.preventDefault();
            }}
          >
            <input type="hidden" name="chapterId" value={chapterId} />
            <button type="submit" disabled={removing || uploading} className={dangerButton}>
              Remove
            </button>
          </form>
        </div>
      ) : (
        <p className="text-sm text-slate-600">No PDF yet.</p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium">
          <span className="sr-only">{current ? "Choose a new PDF" : "Choose a PDF"}</span>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            disabled={uploading}
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setMessage(null);
            }}
            className="text-sm file:mr-3 file:rounded-lg file:border file:border-slate-300 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-slate-100"
          />
        </label>
        <button type="button" onClick={upload} disabled={!file || uploading} className={primaryButton}>
          {uploading ? "Uploading…" : current ? "Replace PDF" : "Upload PDF"}
        </button>
      </div>
      {message && (
        <p role={message.kind === "error" ? "alert" : "status"} className={`text-sm ${message.kind === "error" ? "text-red-700" : "text-green-700"}`}>
          {message.text}
        </p>
      )}
      <p className="text-xs text-slate-500">
        One PDF per chapter, up to 50 MB. Only admins can open it; learners never see the file.
      </p>
    </div>
  );
}
