"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { adminSupabase } from "@/lib/admin/auth";
import { TEXTBOOK_BUCKET } from "@/lib/admin/validation";
import { matchBoardQuestions, readBoardPaper, type BookOutline, type SubjectContext } from "@/lib/ai/board";
import { AiProviderError, aiProvider } from "@/lib/ai/provider";
import { BOARD_EXAMS, BOARD_PATH } from "@/lib/board/papers";
import type { ServerSupabase } from "@/lib/supabase/server";
import type { ActionState } from "./actions";

const NOT_ALLOWED: ActionState = { error: "You need admin access to change the curriculum." };
const NO_AI: ActionState = { error: "AI isn't switched on yet. Add GEMINI_API_KEY to the server's environment variables." };

function done(message?: string): ActionState {
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now(), message };
}

function failed(error: unknown, what: string): ActionState {
  console.error(`admin ${what} failed`, error);
  return { error: `Could not save the ${what}. Please try again.` };
}

// ---------------------------------------------------------------------------
// Papers
// ---------------------------------------------------------------------------
const PaperInput = z
  .object({
    subjectId: z.uuid(),
    year: z.coerce.number().int().min(2000).max(2100),
    exam: z.enum(BOARD_EXAMS),
    setCode: z.string().trim().min(1).max(20),
    paperPath: z.string().regex(BOARD_PATH),
    paperFileName: z.string().trim().min(1).max(200),
    schemePath: z.union([z.string().regex(BOARD_PATH), z.literal("")]),
    schemeFileName: z.string().trim().max(200),
  })
  .refine((r) => r.paperPath.startsWith(`board-papers/${r.subjectId}/`) && (!r.schemePath || r.schemePath.startsWith(`board-papers/${r.subjectId}/`)), {
    message: "That upload doesn't belong to this subject.",
  });

/** Records one uploaded paper (the browser has already put its PDFs in Storage). */
export async function recordBoardPaper(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const input = PaperInput.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0]?.message ?? "Check the paper's details." };
  const r = input.data;
  const { data: claims } = await supabase.auth.getClaims();
  const { error } = await supabase.from("board_papers").insert({
    curriculum_version_id: r.subjectId,
    year: r.year,
    exam: r.exam,
    set_code: r.setCode,
    paper_path: r.paperPath,
    paper_file_name: r.paperFileName,
    scheme_path: r.schemePath || null,
    scheme_file_name: r.schemePath ? r.schemeFileName || null : null,
    uploaded_by: claims?.claims?.sub ?? null,
  });
  if (error) {
    await removeUnusedFiles(supabase, [r.paperPath]);
    if (error.code === "23505") return { error: `Set ${r.setCode} of ${r.year} is already added.` };
    return failed(error, "paper");
  }
  return done();
}

/** Deletes files that no paper points to any more (several sets can share one marking scheme). */
async function removeUnusedFiles(supabase: ServerSupabase, paths: string[]) {
  const unique = [...new Set(paths.filter(Boolean))];
  if (unique.length === 0) return;
  const { data: used } = await supabase
    .from("board_papers")
    .select("paper_path, scheme_path")
    .or(unique.map((p) => `paper_path.eq.${p},scheme_path.eq.${p}`).join(","));
  const stillUsed = new Set((used ?? []).flatMap((u) => [u.paper_path, u.scheme_path]));
  const remove = unique.filter((p) => !stillUsed.has(p));
  if (remove.length) await supabase.storage.from(TEXTBOOK_BUCKET).remove(remove);
}

export async function deleteBoardPaper(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const id = z.uuid().safeParse(form.get("paperId"));
  if (!id.success) return { error: "That paper no longer exists." };
  const { data, error } = await supabase.from("board_papers").delete().eq("id", id.data).select("paper_path, scheme_path");
  if (error) return failed(error, "paper");
  if (!data?.length) return NOT_ALLOWED;
  await removeUnusedFiles(supabase, data.flatMap((d) => [d.paper_path, d.scheme_path ?? ""]));
  return done("Paper deleted.");
}

// ---------------------------------------------------------------------------
// Reading a paper with AI
// ---------------------------------------------------------------------------
type OutlineChapter = {
  id: string;
  chapter_number: number;
  title: string;
  sections: Array<{ id: string; section_code: string; title: string; sequence: number; lesson_pages: Array<{ title: string; sequence: number; content_status: string }> }>;
};

/** The book as the AI sees it, and how to turn its numbers back into ids. */
function bookOutline(chapters: OutlineChapter[]) {
  const sorted = [...chapters].sort((a, b) => a.chapter_number - b.chapter_number);
  const outline: BookOutline = [];
  const ids = new Map<number, { chapterId: string; sectionIds: string[] }>();
  for (const c of sorted) {
    const sections = [...c.sections].sort((a, b) => a.sequence - b.sequence);
    outline.push({
      number: c.chapter_number,
      title: c.title,
      sections: sections.map((s, i) => ({
        number: i + 1,
        code: s.section_code,
        title: s.title,
        pageTitles: [...s.lesson_pages]
          .filter((p) => p.content_status !== "retired")
          .sort((a, b) => a.sequence - b.sequence)
          .map((p) => p.title),
      })),
    });
    ids.set(c.chapter_number, { chapterId: c.id, sectionIds: sections.map((s) => s.id) });
  }
  const place = (chapterNumber: number | null, sectionNumber: number | null) => {
    const c = chapterNumber === null ? undefined : ids.get(chapterNumber);
    if (!c) return { chapter_id: null, section_id: null };
    return { chapter_id: c.chapterId, section_id: sectionNumber === null ? null : c.sectionIds[sectionNumber - 1] ?? null };
  };
  return { outline, place };
}

const PAPER_SELECT = `id, year, set_code, paper_path, paper_file_name, scheme_path, scheme_file_name,
  curriculum_versions(id, board, grade, subject, textbook,
    chapters(id, chapter_number, title, sections(id, section_code, title, sequence, lesson_pages(title, sequence, content_status))))`;

async function download(supabase: ServerSupabase, path: string): Promise<Uint8Array | null> {
  const { data, error } = await supabase.storage.from(TEXTBOOK_BUCKET).download(path);
  if (error || !data) {
    console.error("board paper download failed", path, error);
    return null;
  }
  return new Uint8Array(await data.arrayBuffer());
}

/**
 * Reads a paper (and its marking scheme) with AI: every question, its answer and the chapter
 * and section it belongs to. Replaces the paper's unpublished questions; published ones stay.
 */
export async function readBoardPaperWithAi(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const id = z.uuid().safeParse(form.get("paperId"));
  if (!id.success) return { error: "That paper no longer exists." };
  const provider = aiProvider();
  if (!provider) return NO_AI;

  const { data: paper, error } = await supabase.from("board_papers").select(PAPER_SELECT).eq("id", id.data).maybeSingle();
  if (error) return failed(error, "paper");
  if (!paper) return { error: "That paper no longer exists." };
  const subject = paper.curriculum_versions;
  const { outline, place } = bookOutline(subject.chapters);

  const paperBytes = await download(supabase, paper.paper_path);
  if (!paperBytes) return { error: "Could not open the paper's PDF. Try uploading it again." };
  const schemeBytes = paper.scheme_path ? await download(supabase, paper.scheme_path) : null;

  let questions;
  try {
    questions = await readBoardPaper(
      provider,
      { board: subject.board, grade: subject.grade, subject: subject.subject, textbook: subject.textbook } satisfies SubjectContext,
      outline,
      paper.set_code,
      { fileName: paper.paper_file_name, bytes: paperBytes },
      schemeBytes && paper.scheme_file_name ? { fileName: paper.scheme_file_name, bytes: schemeBytes } : null,
    );
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI board paper failed", e);
    return { error: "Reading the paper failed. Please try again." };
  }

  const { data: published } = await supabase
    .from("board_questions")
    .select("question_number")
    .eq("paper_id", paper.id)
    .eq("content_status", "published");
  const keep = new Set((published ?? []).map((q) => q.question_number));
  const { error: clearError } = await supabase
    .from("board_questions")
    .delete()
    .eq("paper_id", paper.id)
    .neq("content_status", "published");
  if (clearError) return failed(clearError, "questions");

  const rows = questions
    .map((q, i) => ({ q, i }))
    .filter(({ q }) => !keep.has(q.questionNumber))
    .map(({ q, i }) => ({
      paper_id: paper.id,
      ...place(q.chapterNumber, q.sectionNumber),
      question_number: q.questionNumber,
      sequence: i + 1,
      marks: q.marks,
      kind: q.kind,
      prompt: q.prompt,
      options: q.options,
      answer: q.answer,
      marking_points: q.markingPoints,
      has_figure: q.hasFigure,
      content_status: "draft" as const,
    }));
  if (rows.length) {
    const { error: insertError } = await supabase.from("board_questions").insert(rows);
    if (insertError) return failed(insertError, "questions");
  }
  await supabase.from("board_papers").update({ read_at: new Date().toISOString() }).eq("id", paper.id);

  const unmatched = rows.filter((r) => r.chapter_id === null).length;
  const noSection = rows.filter((r) => r.chapter_id !== null && r.section_id === null).length;
  const notes = [
    unmatched ? `${unmatched} not in this book` : "",
    noSection ? `${noSection} matched to a chapter only` : "",
  ].filter(Boolean);
  return done(`Read ${rows.length} questions${notes.length ? ` (${notes.join(", ")})` : ""}. They're drafts: check them, then publish.`);
}

/**
 * Matches a paper's questions that have no section yet to the book's sections (text only, no
 * PDF). Run it after chapters get their sections; questions already in a section are left alone.
 */
export async function matchBoardPaperToSections(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const id = z.uuid().safeParse(form.get("paperId"));
  if (!id.success) return { error: "That paper no longer exists." };
  const provider = aiProvider();
  if (!provider) return NO_AI;

  const { data: paper, error } = await supabase
    .from("board_papers")
    .select(`${PAPER_SELECT}, board_questions(id, prompt, chapter_id, section_id, content_status)`)
    .eq("id", id.data)
    .maybeSingle();
  if (error) return failed(error, "paper");
  if (!paper) return { error: "That paper no longer exists." };
  const subject = paper.curriculum_versions;
  const { outline, place } = bookOutline(subject.chapters);
  const sectioned = new Set(subject.chapters.filter((c) => c.sections.length > 0).map((c) => c.id));
  const todo = paper.board_questions.filter(
    (q) => q.section_id === null && q.chapter_id !== null && sectioned.has(q.chapter_id) && q.content_status !== "retired",
  );
  if (todo.length === 0) return done("No question is waiting for a section.");

  let places;
  try {
    places = await matchBoardQuestions(
      provider,
      { board: subject.board, grade: subject.grade, subject: subject.subject, textbook: subject.textbook },
      outline,
      todo.map((q) => q.prompt),
    );
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI board match failed", e);
    return { error: "Matching failed. Please try again." };
  }
  let placed = 0;
  for (const [i, q] of todo.entries()) {
    const p = place(places[i].chapterNumber, places[i].sectionNumber);
    if (p.section_id) placed++;
    const { error: updateError } = await supabase.from("board_questions").update(p).eq("id", q.id);
    if (updateError) return failed(updateError, "questions");
  }
  return done(`Matched ${placed} of ${todo.length} questions to a section.`);
}

// ---------------------------------------------------------------------------
// Reviewing questions
// ---------------------------------------------------------------------------
const StatusInput = z.object({ id: z.uuid(), status: z.enum(["draft", "published", "retired"]) });

export async function setBoardQuestionStatus(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const input = StatusInput.safeParse({ id: form.get("id"), status: form.get("status") });
  if (!input.success) return { error: "That question no longer exists." };
  if (input.data.status === "published") {
    const { data: q } = await supabase.from("board_questions").select("chapter_id").eq("id", input.data.id).maybeSingle();
    if (q && !q.chapter_id) return { error: "Pick the chapter this question belongs to before publishing it." };
  }
  const { data, error } = await supabase
    .from("board_questions")
    .update({ content_status: input.data.status })
    .eq("id", input.data.id)
    .select("id");
  if (error) return failed(error, "question");
  if (!data?.length) return NOT_ALLOWED;
  return done();
}

/** Publish every draft question of a paper that has a chapter. */
export async function publishBoardPaperQuestions(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const id = z.uuid().safeParse(form.get("paperId"));
  if (!id.success) return { error: "That paper no longer exists." };
  const { data, error } = await supabase
    .from("board_questions")
    .update({ content_status: "published" })
    .eq("paper_id", id.data)
    .in("content_status", ["draft", "review"])
    .not("chapter_id", "is", null)
    .select("id");
  if (error) return failed(error, "questions");
  return done(`Published ${data?.length ?? 0} questions.`);
}

const QuestionUpdate = z.object({
  id: z.uuid(),
  place: z.string(),
  marks: z.coerce.number().min(0.5, "Marks must be at least ½.").max(10),
  prompt: z.string().trim().min(3, "Write the question.").max(6000),
  answer: z.string().trim().max(6000),
  hasFigure: z.string().optional(),
});

/** place is "chapterId", "chapterId:sectionId" or "" (not in this book). */
export async function updateBoardQuestion(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const input = QuestionUpdate.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0]?.message ?? "Check the details." };
  const [chapterId = "", sectionId = ""] = input.data.place.split(":");
  const ids = z.union([z.uuid(), z.literal("")]);
  if (!ids.safeParse(chapterId).success || !ids.safeParse(sectionId).success) return { error: "Pick a chapter and section." };
  const { data, error } = await supabase
    .from("board_questions")
    .update({
      chapter_id: chapterId || null,
      section_id: chapterId && sectionId ? sectionId : null,
      marks: Math.round(input.data.marks * 2) / 2,
      prompt: input.data.prompt,
      answer: input.data.answer || null,
      has_figure: input.data.hasFigure === "on",
    })
    .eq("id", input.data.id)
    .select("id");
  if (error) {
    if (error.code === "23514") return { error: "That section isn't in the chosen chapter." };
    return failed(error, "question");
  }
  if (!data?.length) return NOT_ALLOWED;
  return done("Saved.");
}
