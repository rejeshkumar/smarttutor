"use client";
import { useRef, useState } from "react";
import { addAnswerPhoto, removeAnswerPhoto } from "@/app/exam/actions";
import { Icon } from "@/components/ui/Icon";

export type Photo = { path: string; url: string };
type PhotoResult = { ok: true; photos: Photo[] } | { ok: false; error: string };
export type PhotoActions = {
  add: (form: FormData) => Promise<PhotoResult>;
  remove: (paperId: string, questionId: string, path: string) => Promise<PhotoResult>;
};
const CHAPTER_TEST_PHOTOS: PhotoActions = { add: addAnswerPhoto, remove: removeAnswerPhoto };

const MAX_PHOTOS = 3;
/** Long side of the photo sent to the server: enough to read handwriting, small enough to upload fast. */
const MAX_SIDE = 1600;

/** Shrink a camera photo to a JPEG of at most MAX_SIDE pixels (about 0.2 to 0.5 MB). */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  return blob ?? file;
}

/**
 * Under a written question: "Write on paper and add a photo". The phone offers the camera or the
 * gallery; the photo is shrunk, saved with the paper, and shown as a thumbnail that can be removed.
 */
export function AnswerPhotos({
  attemptId,
  questionId,
  number,
  photos,
  onChange,
  actions = CHAPTER_TEST_PHOTOS,
}: {
  attemptId: string;
  questionId: string;
  number: number;
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
  /** Where photos are saved: chapter tests by default, or board-style papers. */
  actions?: PhotoActions;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"adding" | "removing" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function add(file: File) {
    setError(null);
    setBusy("adding");
    try {
      const blob = await shrink(file);
      const form = new FormData();
      form.set("attemptId", attemptId);
      form.set("questionId", questionId);
      form.set("photo", new File([blob], "answer.jpg", { type: blob.type || "image/jpeg" }));
      const result = await actions.add(form);
      if (result.ok) onChange(result.photos);
      else setError(result.error);
    } catch {
      setError("Couldn't add the photo. Check your connection and try again.");
    } finally {
      setBusy(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove(path: string) {
    setError(null);
    setBusy("removing");
    const result = await actions.remove(attemptId, questionId, path).catch(() => null);
    setBusy(null);
    if (result?.ok) onChange(result.photos);
    else setError(result?.error ?? "Couldn't remove the photo. Please try again.");
  }

  return (
    <div className="flex flex-col gap-2">
      {photos.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={`Photos of your answer to question ${number}`}>
          {photos.map((p, i) => (
            <li key={p.path} className="relative">
              <a href={p.url} target="_blank" rel="noreferrer" className="block">
                {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed link from private storage */}
                <img
                  src={p.url}
                  alt={`Photo ${i + 1} of your written answer`}
                  className="h-24 w-20 rounded-xl object-cover ring-1 ring-slate-200"
                />
              </a>
              <button
                type="button"
                onClick={() => remove(p.path)}
                disabled={busy !== null}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute -top-2 -right-2 grid h-7 w-7 place-items-center rounded-full bg-white text-slate-700 shadow ring-1 ring-slate-300 disabled:opacity-50"
              >
                <Icon name="x" className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {photos.length < MAX_PHOTOS && (
        <label
          className={`flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-brand-400 hover:bg-brand-50 ${
            busy ? "pointer-events-none opacity-60" : ""
          }`}
        >
          <Icon name="camera" className="h-5 w-5 text-brand-600" />
          {busy === "adding"
            ? "Adding photo…"
            : photos.length === 0
              ? "Wrote it on paper? Add a photo"
              : "Add another page"}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={busy !== null}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void add(file);
            }}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
