"use server";
import { z } from "zod";
import { markExamAttempt, type MarkResult } from "@/lib/exam/mark";
import {
  ANSWER_PHOTO_BUCKET,
  MAX_PHOTO_BYTES,
  MAX_PHOTOS_PER_ANSWER,
  PHOTO_TYPES,
  parseAnswerPhotos,
  photoPath,
  signedPhotoUrls,
  type PhotoType,
} from "@/lib/exam/photos";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

/** Mark a handed-in chapter test's written answers with AI (the learner, a parent or a teacher). */
export async function markExam(attemptId: string): Promise<MarkResult> {
  const id = z.uuid().safeParse(attemptId);
  if (!id.success) return { ok: false, error: "That test wasn't found." };
  const supabase = await createServerSupabase();
  return markExamAttempt(supabase, id.data);
}

export type PhotoResult = { ok: true; photos: Array<{ path: string; url: string }> } | { ok: false; error: string };

/**
 * Check, as the signed-in user, that they may write on this open paper and that the question is
 * one of its written questions. Returns the attempt read with the secret key.
 */
async function openPaperFor(attemptId: string, questionId: string) {
  const supabase = await createServerSupabase();
  const { data: visible } = await supabase.from("exam_attempts").select("id, student_id").eq("id", attemptId).maybeSingle();
  if (!visible) return { ok: false, error: "That test wasn't found." } as const;
  const { data: allowed } = await supabase.rpc("can_write_progress", { p_student_id: visible.student_id });
  if (!allowed) return { ok: false, error: "Only the learner can add answers to this test." } as const;

  const admin = createAdminSupabase();
  if (!admin) return { ok: false, error: "Photo answers aren't set up on this server yet." } as const;
  const { data: attempt } = await admin
    .from("exam_attempts")
    .select("id, written_ids, submitted_at, answer_photos")
    .eq("id", attemptId)
    .maybeSingle();
  if (!attempt) return { ok: false, error: "That test wasn't found." } as const;
  if (attempt.submitted_at) return { ok: false, error: "This paper has been handed in, so it can't change now." } as const;
  if (!attempt.written_ids.includes(questionId)) return { ok: false, error: "That question isn't on this paper." } as const;
  return { ok: true, admin, attempt } as const;
}

async function photosOf(admin: NonNullable<ReturnType<typeof createAdminSupabase>>, paths: string[]) {
  const urls = await signedPhotoUrls(admin, { q: paths });
  return paths.map((path, i) => ({ path, url: urls.q?.[i] ?? "" })).filter((p) => p.url);
}

/** Add a photo of a handwritten answer to an open paper (the phone shrinks it first). */
export async function addAnswerPhoto(formData: FormData): Promise<PhotoResult> {
  const ids = z.object({ attemptId: z.uuid(), questionId: z.uuid() }).safeParse({
    attemptId: formData.get("attemptId"),
    questionId: formData.get("questionId"),
  });
  const file = formData.get("photo");
  if (!ids.success || !(file instanceof File)) return { ok: false, error: "That photo couldn't be added." };
  if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) return { ok: false, error: "Use a photo (JPEG, PNG or WebP)." };
  if (file.size === 0 || file.size > MAX_PHOTO_BYTES) return { ok: false, error: "That photo is too large. Try again." };

  const { attemptId, questionId } = ids.data;
  const paper = await openPaperFor(attemptId, questionId);
  if (!paper.ok) return { ok: false, error: paper.error };
  const { admin, attempt } = paper;

  const photos = parseAnswerPhotos(attempt.answer_photos);
  const list = photos[questionId] ?? [];
  if (list.length >= MAX_PHOTOS_PER_ANSWER) {
    return { ok: false, error: `Up to ${MAX_PHOTOS_PER_ANSWER} photos per answer. Remove one to add another.` };
  }

  const path = photoPath(attemptId, questionId, file.type as PhotoType);
  const { error: uploadError } = await admin.storage
    .from(ANSWER_PHOTO_BUCKET)
    .upload(path, new Uint8Array(await file.arrayBuffer()), { contentType: file.type, upsert: false });
  if (uploadError) {
    console.error("exam photo: upload failed", uploadError);
    return { ok: false, error: "Couldn't save the photo. Check your connection and try again." };
  }

  const next = { ...photos, [questionId]: [...list, path] };
  const { error: saveError } = await admin
    .from("exam_attempts")
    .update({ answer_photos: next })
    .eq("id", attemptId)
    .is("submitted_at", null);
  if (saveError) {
    console.error("exam photo: save failed", saveError);
    await admin.storage.from(ANSWER_PHOTO_BUCKET).remove([path]);
    return { ok: false, error: "Couldn't save the photo. Please try again." };
  }
  return { ok: true, photos: await photosOf(admin, next[questionId]) };
}

/** Remove one photo from an answer on an open paper. */
export async function removeAnswerPhoto(attemptId: string, questionId: string, path: string): Promise<PhotoResult> {
  const ids = z.object({ attemptId: z.uuid(), questionId: z.uuid(), path: z.string().max(300) }).safeParse({ attemptId, questionId, path });
  if (!ids.success) return { ok: false, error: "That photo wasn't found." };
  const paper = await openPaperFor(attemptId, questionId);
  if (!paper.ok) return { ok: false, error: paper.error };
  const { admin, attempt } = paper;

  const photos = parseAnswerPhotos(attempt.answer_photos);
  const list = photos[questionId] ?? [];
  if (!list.includes(path)) return { ok: false, error: "That photo wasn't found." };
  const next = { ...photos, [questionId]: list.filter((p) => p !== path) };
  const { error } = await admin.from("exam_attempts").update({ answer_photos: next }).eq("id", attemptId).is("submitted_at", null);
  if (error) {
    console.error("exam photo: remove failed", error);
    return { ok: false, error: "Couldn't remove the photo. Please try again." };
  }
  await admin.storage.from(ANSWER_PHOTO_BUCKET).remove([path]);
  return { ok: true, photos: await photosOf(admin, next[questionId]) };
}

/** Photos already on an open paper (when the learner comes back to it). */
export async function paperPhotos(attemptId: string): Promise<Record<string, Array<{ path: string; url: string }>>> {
  const id = z.uuid().safeParse(attemptId);
  if (!id.success) return {};
  const supabase = await createServerSupabase();
  const { data: visible } = await supabase.from("exam_attempts").select("id").eq("id", id.data).maybeSingle();
  const admin = createAdminSupabase();
  if (!visible || !admin) return {};
  const { data } = await admin.from("exam_attempts").select("answer_photos").eq("id", id.data).maybeSingle();
  const photos = parseAnswerPhotos(data?.answer_photos);
  const urls = await signedPhotoUrls(admin, photos);
  const out: Record<string, Array<{ path: string; url: string }>> = {};
  for (const [q, paths] of Object.entries(photos)) {
    out[q] = paths.map((path, i) => ({ path, url: urls[q]?.[i] ?? "" })).filter((p) => p.url);
  }
  return out;
}
