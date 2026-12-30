"use server";
import { z } from "zod";
import { isPaperSize } from "@/lib/papers/blueprint";
import { practiceAnswer, type PracticeAnswer } from "@/lib/papers/guess";
import { loadGuessPapers, makeGuessPaper } from "@/lib/papers/guess-server";
import { makeBoardPaper, type MakePaperResult } from "@/lib/papers/make";
import { markBoardPaper, markPaperAtHome, type MarkResult } from "@/lib/papers/mark";
import { parsePaper } from "@/lib/papers/paper";
import {
  ANSWER_PHOTO_BUCKET,
  MAX_PHOTO_BYTES,
  MAX_PHOTOS_PER_ANSWER,
  PHOTO_TYPES,
  parseAnswerPhotos,
  signedPhotoUrls,
  type PhotoType,
} from "@/lib/exam/photos";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

const MakeInput = z.object({
  studentId: z.uuid(),
  subjectId: z.uuid(),
  chapterIds: z.array(z.uuid()).min(1).max(20),
  marks: z.coerce.number().int(),
  level: z.enum(["standard", "basic"]),
});

/** Make a new board-style paper: at once from the saved question bank, or with AI (up to a minute). */
export async function makePaper(input: unknown): Promise<MakePaperResult> {
  const parsed = MakeInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Pick at least one chapter and the marks." };
  const { marks } = parsed.data;
  if (!isPaperSize(marks)) return { ok: false, error: "Pick 25, 50 or 80 marks." };
  const supabase = await createServerSupabase();
  return makeBoardPaper(supabase, { ...parsed.data, marks });
}

/** Open a guess paper for a learner to sit: a new try, or the one they haven't handed in yet. */
export async function startGuessPaper(input: unknown): Promise<MakePaperResult> {
  const parsed = z.object({ studentId: z.uuid(), subjectId: z.uuid(), number: z.number().int().min(1).max(50) }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "That guess paper wasn't found." };
  return makeGuessPaper(await createServerSupabase(), parsed.data);
}

/**
 * The answer to one guess question a learner is practising, once they ask for it. Nothing is
 * saved. The learner's class decides which papers they may see, as on the page itself.
 */
export async function revealGuessAnswer(input: unknown): Promise<PracticeAnswer | null> {
  const parsed = z.object({ studentId: z.uuid(), ref: z.string().regex(/^\d{1,2}-\d{1,2}$/) }).safeParse(input);
  if (!parsed.success) return null;
  const supabase = await createServerSupabase();
  const { data: student } = await supabase.from("students").select("grade_level").eq("id", parsed.data.studentId).maybeSingle();
  if (!student) return null;
  return practiceAnswer(await loadGuessPapers(supabase, student.grade_level), parsed.data.ref);
}

/** Mark a handed-in paper's written answers (the learner, a parent or a teacher). */
export async function markPaper(paperId: string): Promise<MarkResult> {
  const id = z.uuid().safeParse(paperId);
  if (!id.success) return { ok: false, error: "That paper wasn't found." };
  const supabase = await createServerSupabase();
  return markBoardPaper(supabase, id.data);
}

/** Save the marks the learner or a parent gave each step of the written answers. No AI. */
export async function saveHomeMarks(paperId: string, given: unknown): Promise<MarkResult> {
  const input = z
    .object({ id: z.uuid(), given: z.record(z.string().max(10), z.array(z.number().min(0).max(5)).max(12)) })
    .safeParse({ id: paperId, given });
  if (!input.success) return { ok: false, error: "Those marks couldn't be saved. Please try again." };
  const supabase = await createServerSupabase();
  return markPaperAtHome(supabase, input.data.id, input.data.given);
}

// ---------------------------------------------------------------------------
// Photos of handwritten answers, as in chapter tests (same private bucket, under papers/).
// ---------------------------------------------------------------------------
export type PhotoResult = { ok: true; photos: Array<{ path: string; url: string }> } | { ok: false; error: string };

async function openPaperFor(paperId: string, questionId: string) {
  const supabase = await createServerSupabase();
  const { data: visible } = await supabase.from("board_style_papers").select("id, student_id").eq("id", paperId).maybeSingle();
  if (!visible) return { ok: false, error: "That paper wasn't found." } as const;
  const { data: allowed } = await supabase.rpc("can_write_progress", { p_student_id: visible.student_id });
  if (!allowed) return { ok: false, error: "Only the learner can add answers to this paper." } as const;
  const admin = createAdminSupabase();
  if (!admin) return { ok: false, error: "Photo answers aren't set up on this server yet." } as const;
  const { data: row } = await admin
    .from("board_style_papers")
    .select("id, paper, started_at, submitted_at, answer_photos")
    .eq("id", paperId)
    .maybeSingle();
  if (!row) return { ok: false, error: "That paper wasn't found." } as const;
  if (row.submitted_at) return { ok: false, error: "This paper has been handed in, so it can't change now." } as const;
  if (!row.started_at) return { ok: false, error: "Start the paper first." } as const;
  const item = parsePaper(row.paper).items.find((i) => i.id === questionId);
  if (!item || item.kind !== "written") return { ok: false, error: "That question isn't on this paper." } as const;
  return { ok: true, admin, row } as const;
}

async function photosOf(admin: NonNullable<ReturnType<typeof createAdminSupabase>>, paths: string[]) {
  const urls = await signedPhotoUrls(admin, { q: paths });
  return paths.map((path, i) => ({ path, url: urls.q?.[i] ?? "" })).filter((p) => p.url);
}

const QuestionId = z.string().regex(/^q\d{1,2}(i|ii|iii)?$/);

export async function addPaperPhoto(formData: FormData): Promise<PhotoResult> {
  const ids = z.object({ attemptId: z.uuid(), questionId: QuestionId }).safeParse({
    attemptId: formData.get("attemptId"),
    questionId: formData.get("questionId"),
  });
  const file = formData.get("photo");
  if (!ids.success || !(file instanceof File)) return { ok: false, error: "That photo couldn't be added." };
  if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) return { ok: false, error: "Use a photo (JPEG, PNG or WebP)." };
  if (file.size === 0 || file.size > MAX_PHOTO_BYTES) return { ok: false, error: "That photo is too large. Try again." };

  const { attemptId: paperId, questionId } = ids.data;
  const open = await openPaperFor(paperId, questionId);
  if (!open.ok) return { ok: false, error: open.error };
  const { admin, row } = open;
  const photos = parseAnswerPhotos(row.answer_photos);
  const list = photos[questionId] ?? [];
  if (list.length >= MAX_PHOTOS_PER_ANSWER) {
    return { ok: false, error: `Up to ${MAX_PHOTOS_PER_ANSWER} photos per answer. Remove one to add another.` };
  }
  const type = file.type as PhotoType;
  const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
  const path = `papers/${paperId}/${questionId}/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await admin.storage
    .from(ANSWER_PHOTO_BUCKET)
    .upload(path, new Uint8Array(await file.arrayBuffer()), { contentType: file.type, upsert: false });
  if (uploadError) {
    console.error("paper photo: upload failed", uploadError);
    return { ok: false, error: "Couldn't save the photo. Check your connection and try again." };
  }
  const next = { ...photos, [questionId]: [...list, path] };
  const { error: saveError } = await admin
    .from("board_style_papers")
    .update({ answer_photos: next })
    .eq("id", paperId)
    .is("submitted_at", null);
  if (saveError) {
    console.error("paper photo: save failed", saveError);
    await admin.storage.from(ANSWER_PHOTO_BUCKET).remove([path]);
    return { ok: false, error: "Couldn't save the photo. Please try again." };
  }
  return { ok: true, photos: await photosOf(admin, next[questionId]) };
}

export async function removePaperPhoto(paperId: string, questionId: string, path: string): Promise<PhotoResult> {
  const ids = z.object({ paperId: z.uuid(), questionId: QuestionId, path: z.string().max(300) }).safeParse({ paperId, questionId, path });
  if (!ids.success) return { ok: false, error: "That photo wasn't found." };
  const open = await openPaperFor(paperId, questionId);
  if (!open.ok) return { ok: false, error: open.error };
  const { admin, row } = open;
  const photos = parseAnswerPhotos(row.answer_photos);
  const list = photos[questionId] ?? [];
  if (!list.includes(path)) return { ok: false, error: "That photo wasn't found." };
  const next = { ...photos, [questionId]: list.filter((p) => p !== path) };
  const { error } = await admin.from("board_style_papers").update({ answer_photos: next }).eq("id", paperId).is("submitted_at", null);
  if (error) {
    console.error("paper photo: remove failed", error);
    return { ok: false, error: "Couldn't remove the photo. Please try again." };
  }
  await admin.storage.from(ANSWER_PHOTO_BUCKET).remove([path]);
  return { ok: true, photos: await photosOf(admin, next[questionId]) };
}

/** Photos on a paper (signed links), for the paper and its result. */
export async function paperPhotoLinks(paperId: string): Promise<Record<string, Array<{ path: string; url: string }>>> {
  const id = z.uuid().safeParse(paperId);
  if (!id.success) return {};
  const supabase = await createServerSupabase();
  const { data: visible } = await supabase.from("board_style_papers").select("id").eq("id", id.data).maybeSingle();
  const admin = createAdminSupabase();
  if (!visible || !admin) return {};
  const { data } = await admin.from("board_style_papers").select("answer_photos").eq("id", id.data).maybeSingle();
  const photos = parseAnswerPhotos(data?.answer_photos);
  const urls = await signedPhotoUrls(admin, photos);
  const out: Record<string, Array<{ path: string; url: string }>> = {};
  for (const [q, paths] of Object.entries(photos)) {
    out[q] = paths.map((path, i) => ({ path, url: urls[q]?.[i] ?? "" })).filter((p) => p.url);
  }
  return out;
}
