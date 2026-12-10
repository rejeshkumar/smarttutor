import "server-only";
import { z } from "zod";
import type { AdminSupabase } from "@/lib/supabase/admin";

/** Private bucket for photos of handwritten test answers (migration 0016). */
export const ANSWER_PHOTO_BUCKET = "exam-answers";
export const MAX_PHOTOS_PER_ANSWER = 3;
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type PhotoType = (typeof PHOTO_TYPES)[number];

/** exam_attempts.answer_photos: written question id -> storage paths, in the order taken. */
export type AnswerPhotos = Record<string, string[]>;

const PhotosSchema = z.record(z.string(), z.array(z.string()));
export function parseAnswerPhotos(raw: unknown): AnswerPhotos {
  const parsed = PhotosSchema.safeParse(raw);
  return parsed.success ? parsed.data : {};
}

export function photoPath(attemptId: string, questionId: string, type: PhotoType): string {
  const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
  return `${attemptId}/${questionId}/${crypto.randomUUID()}.${ext}`;
}

/** Short-lived links to show photos (one hour). Missing files are left out. */
export async function signedPhotoUrls(admin: AdminSupabase, photos: AnswerPhotos): Promise<Record<string, string[]>> {
  const paths = Object.values(photos).flat();
  if (paths.length === 0) return {};
  const { data } = await admin.storage.from(ANSWER_PHOTO_BUCKET).createSignedUrls(paths, 60 * 60);
  const byPath = new Map((data ?? []).filter((d) => d.signedUrl && d.path).map((d) => [d.path as string, d.signedUrl]));
  const out: Record<string, string[]> = {};
  for (const [id, list] of Object.entries(photos)) {
    out[id] = list.map((p) => byPath.get(p)).filter((u): u is string => Boolean(u));
  }
  return out;
}

/** The photos' bytes for the AI, in order. Unreadable files are skipped. */
export async function downloadPhotos(
  admin: AdminSupabase,
  paths: string[],
): Promise<Array<{ mimeType: PhotoType; bytes: Uint8Array }>> {
  const files = await Promise.all(
    paths.map(async (path): Promise<{ mimeType: PhotoType; bytes: Uint8Array } | null> => {
      const { data, error } = await admin.storage.from(ANSWER_PHOTO_BUCKET).download(path);
      if (error || !data) {
        console.error("exam photo: download failed", path, error);
        return null;
      }
      const type = (PHOTO_TYPES as readonly string[]).includes(data.type) ? (data.type as PhotoType) : "image/jpeg";
      return { mimeType: type, bytes: new Uint8Array(await data.arrayBuffer()) };
    }),
  );
  return files.filter((f): f is { mimeType: PhotoType; bytes: Uint8Array } => f !== null);
}
