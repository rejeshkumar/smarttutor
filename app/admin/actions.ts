"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PostgrestError } from "@supabase/supabase-js";
import { z } from "zod";
import { adminSupabase } from "@/lib/admin/auth";
import { parseVisual } from "@/lib/lesson/visual";
import {
  checkQuestions,
  draftChapter,
  draftSectionQuestions,
  draftVisuals,
  findKeyTerms,
  pickAnimations,
} from "@/lib/ai/draft";
import { parseKeyTerms } from "@/lib/lesson/key-terms";
import { compareSectionCodes } from "@/lib/admin/section-order";
import { AiProviderError, aiProvider } from "@/lib/ai/provider";
import {
  ChapterInput,
  ChapterPdfRecord,
  TEXTBOOK_BUCKET,
  ChapterUpdate,
  LessonPageInput,
  LessonPageUpdate,
  MoveInput,
  QUIZ_POOL_TARGET,
  QuizQuestionUpdate,
  withAiCheckNote,
  withoutAiCheckNote,
  SectionInput,
  SectionUpdate,
  SubjectInput,
  SubjectUpdate,
  chapterSlug,
  formObject,
  neighbourIndex,
  uniqueSlug,
} from "@/lib/admin/validation";
import type { ServerSupabase } from "@/lib/supabase/server";

export type ActionState = {
  error?: string;
  ok?: boolean;
  at?: number;
  message?: string;
  /** addChapterVisuals: pages saved in this call, and pages still without a picture afterwards. */
  saved?: number;
  remaining?: number;
};

/** Pages per AI call when adding pictures, so one call stays well inside the 300 s function limit. */
const VISUAL_BATCH = 5;

const NOT_ALLOWED: ActionState = { error: "You need admin access to change the curriculum." };

function friendly(error: PostgrestError, what: string): ActionState {
  switch (error.code) {
    case "23505":
      return { error: `That ${what} already exists. Use a different number or name.` };
    case "23503":
      return {
        error: `This ${what} can't be deleted because learners already have progress on it. Set it to draft or retired instead.`,
      };
    case "42501":
      return NOT_ALLOWED;
    default:
      console.error(`admin ${what} write failed`, error);
      return { error: `Could not save the ${what}. Please try again.` };
  }
}

function invalid(error: z.ZodError): ActionState {
  return { error: error.issues[0]?.message ?? "Check the details." };
}

function saved(): ActionState {
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now() };
}

/** RLS turns a forbidden update or delete into zero rows rather than an error. */
function touched(rows: unknown[] | null): boolean {
  return Array.isArray(rows) && rows.length > 0;
}

function idFrom(form: FormData, key = "id"): string {
  return String(form.get(key) ?? "");
}

// ---------------------------------------------------------------------------
// Subjects: one curriculum version = one subject and textbook for a class.
// ---------------------------------------------------------------------------
export async function createSubject(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = SubjectInput.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const s = parsed.data;
  const { data, error } = await supabase
    .from("curriculum_versions")
    .insert({
      board: s.board,
      grade: s.grade,
      subject: s.subject,
      textbook: s.textbook,
      edition: s.edition,
      version: s.version,
      status: "draft",
    })
    .select("id")
    .single();
  if (error) return friendly(error, "subject");
  revalidatePath("/", "layout");
  redirect(`/admin/subjects/${data.id}`);
}

export async function updateSubject(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = SubjectUpdate.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const s = parsed.data;
  const { data: claims } = await supabase.auth.getClaims();
  const { data, error } = await supabase
    .from("curriculum_versions")
    .update({
      subject: s.subject,
      textbook: s.textbook,
      edition: s.edition,
      version: s.version,
      status: s.status,
      ...(s.status === "published"
        ? { published_at: new Date().toISOString(), approved_by: claims?.claims?.sub ?? null }
        : {}),
    })
    .eq("id", s.id)
    .select("id");
  if (error) return friendly(error, "subject");
  if (!touched(data)) return NOT_ALLOWED;
  return saved();
}

export async function deleteSubject(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const grade = idFrom(form, "grade");
  const { data, error } = await supabase.from("curriculum_versions").delete().eq("id", idFrom(form)).select("id");
  if (error) return friendly(error, "subject");
  if (!touched(data)) return NOT_ALLOWED;
  revalidatePath("/", "layout");
  redirect(`/admin?grade=${encodeURIComponent(grade)}`);
}

// ---------------------------------------------------------------------------
// Chapters
// ---------------------------------------------------------------------------
export async function createChapter(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = ChapterInput.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const c = parsed.data;

  const { data: version, error: vErr } = await supabase
    .from("curriculum_versions")
    .select("grade, subject")
    .eq("id", c.curriculumVersionId)
    .maybeSingle();
  if (vErr) return friendly(vErr, "chapter");
  if (!version) return { error: "That subject no longer exists." };

  // Learners open chapters at /learn/<slug>, so keep slugs unique across every class.
  const base = chapterSlug(version.grade, version.subject, c.title);
  const { data: clashes } = await supabase.from("chapters").select("slug").like("slug", `${base}%`);
  const slug = uniqueSlug(base, (clashes ?? []).map((r) => r.slug));

  const { data, error } = await supabase
    .from("chapters")
    .insert({
      curriculum_version_id: c.curriculumVersionId,
      chapter_number: c.chapterNumber,
      sequence: c.chapterNumber,
      title: c.title,
      slug,
    })
    .select("id")
    .single();
  if (error) return friendly(error, "chapter");
  revalidatePath("/", "layout");
  redirect(`/admin/chapters/${data.id}`);
}

/**
 * For bulk PDF uploads: the id of the subject's chapter with this number, creating it as
 * "Chapter N" when it doesn't exist yet (the admin can rename it afterwards).
 */
export async function ensureChapter(subjectId: string, chapterNumber: number): Promise<{ error?: string; chapterId?: string }> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = ChapterInput.safeParse({ curriculumVersionId: subjectId, chapterNumber, title: `Chapter ${chapterNumber}` });
  if (!parsed.success) return invalid(parsed.error);
  const c = parsed.data;
  const { data: existing } = await supabase
    .from("chapters")
    .select("id")
    .eq("curriculum_version_id", c.curriculumVersionId)
    .eq("chapter_number", c.chapterNumber)
    .maybeSingle();
  if (existing) return { chapterId: existing.id };

  const { data: version } = await supabase
    .from("curriculum_versions")
    .select("grade, subject")
    .eq("id", c.curriculumVersionId)
    .maybeSingle();
  if (!version) return { error: "That subject no longer exists." };
  const base = chapterSlug(version.grade, version.subject, c.title);
  const { data: clashes } = await supabase.from("chapters").select("slug").like("slug", `${base}%`);
  const { data, error } = await supabase
    .from("chapters")
    .insert({
      curriculum_version_id: c.curriculumVersionId,
      chapter_number: c.chapterNumber,
      sequence: c.chapterNumber,
      title: c.title,
      slug: uniqueSlug(base, (clashes ?? []).map((r) => r.slug)),
    })
    .select("id")
    .single();
  if (error) return friendly(error, "chapter");
  return { chapterId: data.id };
}

export async function updateChapter(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = ChapterUpdate.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const c = parsed.data;
  // The slug stays as created, so saved links and resume points keep working after a rename.
  const { data, error } = await supabase
    .from("chapters")
    .update({ chapter_number: c.chapterNumber, sequence: c.chapterNumber, title: c.title })
    .eq("id", c.id)
    .select("id");
  if (error) return friendly(error, "chapter");
  if (!touched(data)) return NOT_ALLOWED;
  return saved();
}

export async function deleteChapter(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const subjectId = idFrom(form, "subjectId");
  const { data: pdf } = await supabase
    .from("chapter_source_documents")
    .select("storage_path")
    .eq("chapter_id", idFrom(form))
    .maybeSingle();
  const { data, error } = await supabase.from("chapters").delete().eq("id", idFrom(form)).select("id");
  if (error) return friendly(error, "chapter");
  if (!touched(data)) return NOT_ALLOWED;
  if (pdf) await supabase.storage.from(TEXTBOOK_BUCKET).remove([pdf.storage_path]);
  revalidatePath("/", "layout");
  redirect(`/admin/subjects/${subjectId}`);
}

// ---------------------------------------------------------------------------
// Chapter textbook PDF. The browser uploads the file straight to Storage (Vercel caps
// request bodies at about 4.5 MB), then this records it against the chapter.
// ---------------------------------------------------------------------------
export async function recordChapterPdf(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = ChapterPdfRecord.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const r = parsed.data;

  // The file must really be in Storage under this chapter's folder.
  const folder = `chapters/${r.chapterId}`;
  const name = r.path.slice(folder.length + 1);
  const { data: listed, error: listError } = await supabase.storage
    .from(TEXTBOOK_BUCKET)
    .list(folder, { search: name, limit: 10 });
  const stored = listed?.find((f) => f.name === name);
  if (listError || !stored) return { error: "The upload didn't finish. Please try again." };

  const { data: previous } = await supabase
    .from("chapter_source_documents")
    .select("storage_path")
    .eq("chapter_id", r.chapterId)
    .maybeSingle();
  const { data: claims } = await supabase.auth.getClaims();
  const size = Number((stored.metadata as { size?: number } | null)?.size ?? r.size);
  const { error } = await supabase.from("chapter_source_documents").upsert({
    chapter_id: r.chapterId,
    storage_path: r.path,
    file_name: r.fileName,
    size_bytes: size > 0 ? size : r.size,
    uploaded_by: claims?.claims?.sub ?? null,
    uploaded_at: new Date().toISOString(),
  });
  if (error) {
    await supabase.storage.from(TEXTBOOK_BUCKET).remove([r.path]);
    return friendly(error, "textbook PDF");
  }
  if (previous && previous.storage_path !== r.path) {
    await supabase.storage.from(TEXTBOOK_BUCKET).remove([previous.storage_path]);
  }
  return saved();
}

export async function removeChapterPdf(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const { data, error } = await supabase
    .from("chapter_source_documents")
    .delete()
    .eq("chapter_id", idFrom(form, "chapterId"))
    .select("storage_path");
  if (error) return friendly(error, "textbook PDF");
  if (!touched(data)) return NOT_ALLOWED;
  await supabase.storage.from(TEXTBOOK_BUCKET).remove(data.map((d) => d.storage_path));
  return saved();
}

// ---------------------------------------------------------------------------
// AI drafts from the chapter's textbook PDF. Everything is saved as a draft for an admin to
// review and publish; nothing reaches learners until a person publishes it.
// ---------------------------------------------------------------------------
export async function draftChapterFromPdf(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(idFrom(form, "chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const provider = aiProvider();
  if (!provider) {
    return { error: "AI drafting isn't switched on yet. Add GEMINI_API_KEY (or ANTHROPIC_API_KEY) to the server's environment variables." };
  }

  const { data: chapter, error: chapterError } = await supabase
    .from("chapters")
    .select(
      "chapter_number, title, curriculum_versions(board, grade, subject, textbook), chapter_source_documents(storage_path, file_name)",
    )
    .eq("id", chapterId.data)
    .maybeSingle();
  if (chapterError) return friendly(chapterError, "draft");
  if (!chapter) return { error: "That chapter no longer exists." };
  const pdf = chapter.chapter_source_documents;
  if (!pdf) return { error: "Upload the chapter's textbook PDF first." };

  const { data: file, error: downloadError } = await supabase.storage.from(TEXTBOOK_BUCKET).download(pdf.storage_path);
  if (downloadError || !file) return { error: "Couldn't open the uploaded PDF. Try uploading it again." };

  const subject = chapter.curriculum_versions;
  let draft;
  try {
    draft = await draftChapter(
      provider,
      {
        board: subject.board,
        grade: subject.grade,
        subject: subject.subject,
        textbook: subject.textbook,
        chapterNumber: chapter.chapter_number,
        chapterTitle: chapter.title,
      },
      { fileName: pdf.file_name, bytes: new Uint8Array(await file.arrayBuffer()) },
    );
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI chapter draft failed", e);
    return { error: "Drafting failed. Please try again." };
  }

  const { data: counts, error } = await supabase.rpc("import_chapter_draft", {
    p_chapter_id: chapterId.data,
    p_draft: draft,
  });
  if (error) return friendly(error, "draft");
  const c = counts as { sections: number; pages: number; questions: number };
  revalidatePath("/", "layout");
  return {
    ok: true,
    at: Date.now(),
    message: `Drafted ${c.pages} lesson pages (${c.sections} new sections) and ${c.questions} quiz questions. They're saved as drafts: review each one and publish it when it's ready.`,
  };
}

/**
 * Add AI-drafted icons, diagrams and animations to a chapter's existing lesson pages that don't
 * have one yet. Only the visual changes; text and publish status are left as they are, so an
 * admin should look over the new diagrams on published pages.
 */
export async function addChapterVisuals(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(idFrom(form, "chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const provider = aiProvider();
  if (!provider) return { error: "AI drafting isn't switched on yet. Add GEMINI_API_KEY to the server's environment variables." };

  const { data: chapter, error: chapterError } = await supabase
    .from("chapters")
    .select(
      "chapter_number, title, curriculum_versions(board, grade, subject, textbook), chapter_source_documents(storage_path, file_name), sections(sequence, lesson_pages(id, sequence, title, teaching_text, visual, kind))",
    )
    .eq("id", chapterId.data)
    .maybeSingle();
  if (chapterError) return friendly(chapterError, "diagram");
  if (!chapter) return { error: "That chapter no longer exists." };
  const pdf = chapter.chapter_source_documents;
  if (!pdf) return { error: "Upload the chapter's textbook PDF first." };
  const pages = [...chapter.sections]
    .sort((a, b) => a.sequence - b.sequence)
    .flatMap((s) => [...s.lesson_pages].sort((a, b) => a.sequence - b.sequence))
    .filter((p) => p.kind === "teaching")
    .filter((p) => p.visual === null)
    .map((p) => ({ id: p.id, title: p.title, teachingText: p.teaching_text }));
  if (pages.length === 0) return { ok: true, at: Date.now(), message: "Every lesson page already has a diagram.", saved: 0, remaining: 0 };
  const batch = pages.slice(0, VISUAL_BATCH);

  const { data: file, error: downloadError } = await supabase.storage.from(TEXTBOOK_BUCKET).download(pdf.storage_path);
  if (downloadError || !file) return { error: "Couldn't open the uploaded PDF. Try uploading it again." };
  const subject = chapter.curriculum_versions;
  let visuals;
  try {
    visuals = await draftVisuals(
      provider,
      {
        board: subject.board,
        grade: subject.grade,
        subject: subject.subject,
        textbook: subject.textbook,
        chapterNumber: chapter.chapter_number,
        chapterTitle: chapter.title,
      },
      { fileName: pdf.file_name, bytes: new Uint8Array(await file.arrayBuffer()) },
      batch,
    );
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI chapter visuals failed", e);
    return { error: "Drawing the diagrams failed. Please try again." };
  }

  let saved = 0;
  for (const [id, visual] of visuals) {
    const { data, error } = await supabase.from("lesson_pages").update({ visual }).eq("id", id).is("visual", null).select("id");
    if (error) return friendly(error, "diagram");
    saved += data?.length ?? 0;
  }
  revalidatePath("/", "layout");
  const remaining = pages.length - saved;
  return {
    ok: true,
    at: Date.now(),
    saved,
    remaining,
    message:
      remaining > 0
        ? `Added diagrams to ${saved} lesson pages; ${remaining} still to go.`
        : `Added diagrams to ${saved} lesson pages. Check them on each page before learners see them.`,
  };
}

// ---------------------------------------------------------------------------
// Quiz questions
// ---------------------------------------------------------------------------
export async function updateQuizQuestion(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = QuizQuestionUpdate.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const q = parsed.data;
  const { data, error } = await supabase
    .from("quiz_questions")
    .update({
      prompt: q.prompt,
      options: q.options,
      correct_option: q.correctOption,
      explanation: q.explanation,
      difficulty: q.difficulty,
      section_id: q.sectionId,
      content_status: q.status,
    })
    .eq("id", q.id)
    .select("id");
  if (error) return friendly(error, "quiz question");
  if (!touched(data)) return NOT_ALLOWED;
  return saved();
}

/** Review list buttons: publish, reject (retire) or restore (back to draft) one question. */
export async function setQuizQuestionStatus(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const id = z.uuid().safeParse(idFrom(form));
  const status = z.enum(["published", "retired", "draft"]).safeParse(form.get("status"));
  if (!id.success || !status.success) return { error: "That question no longer exists." };
  const update: { content_status: typeof status.data; explanation?: string | null } = { content_status: status.data };
  if (status.data !== "retired") {
    const { data: row } = await supabase.from("quiz_questions").select("explanation").eq("id", id.data).maybeSingle();
    if (row) update.explanation = withoutAiCheckNote(row.explanation);
  }
  const { data, error } = await supabase.from("quiz_questions").update(update).eq("id", id.data).select("id");
  if (error) return friendly(error, "quiz question");
  if (!touched(data)) return NOT_ALLOWED;
  return saved();
}

export async function deleteQuizQuestion(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = idFrom(form, "chapterId");
  const { data, error } = await supabase.from("quiz_questions").delete().eq("id", idFrom(form)).select("id");
  if (error) return friendly(error, "quiz question");
  if (!touched(data)) return NOT_ALLOWED;
  revalidatePath("/", "layout");
  redirect(`/admin/chapters/${chapterId}#quiz`);
}

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------
export async function createSection(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = SectionInput.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const s = parsed.data;
  const { data: last } = await supabase
    .from("sections")
    .select("sequence")
    .eq("chapter_id", s.chapterId)
    .order("sequence", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("sections").insert({
    chapter_id: s.chapterId,
    section_code: s.code,
    title: s.title,
    sequence: (last?.sequence ?? 0) + 1,
    source_page_start: s.pageStart,
    source_page_end: s.pageEnd,
  });
  if (error) return friendly(error, "section");
  return saved();
}

export async function updateSection(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = SectionUpdate.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const s = parsed.data;
  const { data, error } = await supabase
    .from("sections")
    .update({
      section_code: s.code,
      title: s.title,
      source_page_start: s.pageStart,
      source_page_end: s.pageEnd,
    })
    .eq("id", s.id)
    .select("id");
  if (error) return friendly(error, "section");
  if (!touched(data)) return NOT_ALLOWED;
  return saved();
}

export async function deleteSection(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const { data, error } = await supabase.from("sections").delete().eq("id", idFrom(form)).select("id");
  if (error) return friendly(error, "section");
  if (!touched(data)) return NOT_ALLOWED;
  return saved();
}

export async function moveSection(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = MoveInput.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const { data: row } = await supabase.from("sections").select("chapter_id").eq("id", parsed.data.id).maybeSingle();
  if (!row) return NOT_ALLOWED;
  const { data: siblings, error } = await supabase
    .from("sections")
    .select("id, sequence")
    .eq("chapter_id", row.chapter_id)
    .order("sequence");
  if (error) return friendly(error, "section");
  return swapSequence(supabase, "sections", siblings, parsed.data.id, parsed.data.direction);
}

/** Put a chapter's sections in book order (7.1, 7.2 ... 7.10), for learners and the editor alike. */
export async function sortSectionsByNumber(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(idFrom(form, "chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const { data: sections, error } = await supabase
    .from("sections")
    .select("id, section_code, sequence")
    .eq("chapter_id", chapterId.data)
    .order("sequence");
  if (error) return friendly(error, "section");
  const sorted = [...sections].sort((a, b) => compareSectionCodes(a.section_code, b.section_code));
  for (const [i, s] of sorted.entries()) {
    if (s.sequence === i + 1) continue;
    const { error: updateError } = await supabase.from("sections").update({ sequence: i + 1 }).eq("id", s.id);
    if (updateError) return friendly(updateError, "section");
  }
  return saved();
}

// ---------------------------------------------------------------------------
// Lesson pages
// ---------------------------------------------------------------------------
function pageColumns(p: Omit<z.infer<typeof LessonPageUpdate>, "id">) {
  return {
    title: p.title,
    teaching_text: p.teachingText,
    practical_example: p.practicalExample,
    activity: p.activity,
    key_point: p.keyPoint,
    formula: p.formula,
    printed_page_ref: p.printedPageRef,
    content_status: p.status,
    visual: p.visual,
    key_terms: p.keyTerms,
    kind: p.kind,
    problem: p.problem,
  };
}

export async function createLessonPage(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = LessonPageInput.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const { sectionId, ...fields } = parsed.data;
  const { data: section } = await supabase.from("sections").select("chapter_id").eq("id", sectionId).maybeSingle();
  if (!section) return { error: "That section no longer exists." };
  const { data: last } = await supabase
    .from("lesson_pages")
    .select("sequence")
    .eq("section_id", sectionId)
    .order("sequence", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("lesson_pages").insert({
    section_id: sectionId,
    sequence: (last?.sequence ?? 0) + 1,
    ...pageColumns(fields),
  });
  if (error) return friendly(error, "lesson page");
  revalidatePath("/", "layout");
  redirect(`/admin/chapters/${section.chapter_id}#section-${sectionId}`);
}

export async function updateLessonPage(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = LessonPageUpdate.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const { data, error } = await supabase
    .from("lesson_pages")
    .update(pageColumns(parsed.data))
    .eq("id", parsed.data.id)
    .select("id");
  if (error) return friendly(error, "lesson page");
  if (!touched(data)) return NOT_ALLOWED;
  return saved();
}

/**
 * Publish every draft or in-review lesson page and quiz question in one chapter, after an admin
 * has reviewed them.
 * Retired pages stay retired. Learners still need the subject itself to be published.
 */
export async function publishChapterPages(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(idFrom(form, "chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const { data: sections, error: sectionError } = await supabase
    .from("sections")
    .select("id")
    .eq("chapter_id", chapterId.data);
  if (sectionError) return friendly(sectionError, "lesson page");
  const sectionIds = (sections ?? []).map((s) => s.id);
  if (sectionIds.length === 0) return { error: "This chapter has no lesson pages yet." };
  const { data: claims } = await supabase.auth.getClaims();
  const { data, error } = await supabase
    .from("lesson_pages")
    .update({ content_status: "published", reviewed_by: claims?.claims?.sub ?? null })
    .in("section_id", sectionIds)
    .in("content_status", ["draft", "review"])
    .select("id");
  if (error) return friendly(error, "lesson page");
  const { data: questions, error: questionError } = await supabase
    .from("quiz_questions")
    .update({ content_status: "published" })
    .eq("chapter_id", chapterId.data)
    .in("content_status", ["draft", "review"])
    .select("id");
  if (questionError) return friendly(questionError, "quiz question");
  revalidatePath("/", "layout");
  const n = data?.length ?? 0;
  const q = questions?.length ?? 0;
  const parts = [
    n > 0 ? `${n} lesson page${n === 1 ? "" : "s"}` : null,
    q > 0 ? `${q} quiz question${q === 1 ? "" : "s"}` : null,
  ].filter(Boolean);
  return {
    ok: true,
    at: Date.now(),
    message: parts.length === 0 ? "Everything in this chapter is already published." : `Published ${parts.join(" and ")}.`,
  };
}

export async function deleteLessonPage(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = idFrom(form, "chapterId");
  const { data, error } = await supabase.from("lesson_pages").delete().eq("id", idFrom(form)).select("id");
  if (error) return friendly(error, "lesson page");
  if (!touched(data)) return NOT_ALLOWED;
  revalidatePath("/", "layout");
  redirect(`/admin/chapters/${chapterId}`);
}

export async function moveLessonPage(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const parsed = MoveInput.safeParse(formObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const { data: row } = await supabase
    .from("lesson_pages")
    .select("section_id")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (!row) return NOT_ALLOWED;
  const { data: siblings, error } = await supabase
    .from("lesson_pages")
    .select("id, sequence")
    .eq("section_id", row.section_id)
    .order("sequence");
  if (error) return friendly(error, "lesson page");
  return swapSequence(supabase, "lesson_pages", siblings, parsed.data.id, parsed.data.direction);
}

/**
 * Swaps an item's sequence with its neighbour. lesson_pages is unique on (section, sequence),
 * so the item parks on a free negative sequence first.
 */
async function swapSequence(
  supabase: ServerSupabase,
  table: "sections" | "lesson_pages",
  siblings: Array<{ id: string; sequence: number }>,
  id: string,
  direction: "up" | "down",
): Promise<ActionState> {
  const index = siblings.findIndex((s) => s.id === id);
  const target = neighbourIndex(siblings.length, index, direction);
  if (target < 0) return { ok: true };
  const a = siblings[index];
  const b = siblings[target];
  const what = table === "sections" ? "section" : "lesson page";
  const steps: Array<[string, number]> = [
    [a.id, -1 - Math.abs(b.sequence)],
    [b.id, a.sequence],
    [a.id, b.sequence],
  ];
  for (const [rowId, sequence] of steps) {
    const { error } = await supabase.from(table).update({ sequence }).eq("id", rowId);
    if (error) return friendly(error, what);
  }
  return saved();
}

/**
 * Give lesson pages one of the built-in animations where one fits. Uses page titles and text only
 * (no PDF), so a whole chapter is one quick request. Keeps each page's icon and diagram.
 */
export async function addChapterAnimations(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(idFrom(form, "chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const provider = aiProvider();
  if (!provider) return { error: "AI drafting isn't switched on yet. Add GEMINI_API_KEY to the server's environment variables." };

  const { data: chapter, error } = await supabase
    .from("chapters")
    .select(
      "chapter_number, title, curriculum_versions(board, grade, subject, textbook), sections(sequence, lesson_pages(id, sequence, title, teaching_text, visual, kind))",
    )
    .eq("id", chapterId.data)
    .maybeSingle();
  if (error) return friendly(error, "animation");
  if (!chapter) return { error: "That chapter no longer exists." };
  const all = [...chapter.sections]
    .sort((a, b) => a.sequence - b.sequence)
    .flatMap((s) => [...s.lesson_pages].sort((a, b) => a.sequence - b.sequence))
    .filter((p) => p.kind === "teaching");
  const candidates = all.filter((p) => !parseVisual(p.visual)?.animation);
  if (candidates.length === 0) return { ok: true, at: Date.now(), message: "Every lesson page already has an animation." };

  const subject = chapter.curriculum_versions;
  let picks;
  try {
    picks = await pickAnimations(
      provider,
      {
        board: subject.board,
        grade: subject.grade,
        subject: subject.subject,
        textbook: subject.textbook,
        chapterNumber: chapter.chapter_number,
        chapterTitle: chapter.title,
      },
      candidates.map((p) => ({ id: p.id, title: p.title, teachingText: p.teaching_text })),
    );
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI animation picks failed", e);
    return { error: "Choosing animations failed. Please try again." };
  }

  let saved = 0;
  for (const page of candidates) {
    const animation = picks.get(page.id);
    if (!animation) continue;
    const current = parseVisual(page.visual);
    const visual = { icon: current?.icon ?? null, diagram: current?.diagram ?? null, animation };
    const { error: updateError } = await supabase.from("lesson_pages").update({ visual }).eq("id", page.id);
    if (updateError) return friendly(updateError, "animation");
    saved += 1;
  }
  revalidatePath("/", "layout");
  return {
    ok: true,
    at: Date.now(),
    message:
      saved > 0
        ? `Added animations to ${saved} lesson pages. The other ${candidates.length - saved} had no built-in animation that fits.`
        : "None of the built-in animations fits these pages.",
  };
}

type ChapterContextRow = {
  chapter_number: number;
  title: string;
  curriculum_versions: { board: string; grade: string; subject: string; textbook: string };
};

function chapterContext(chapter: ChapterContextRow) {
  const subject = chapter.curriculum_versions;
  return {
    board: subject.board,
    grade: subject.grade,
    subject: subject.subject,
    textbook: subject.textbook,
    chapterNumber: chapter.chapter_number,
    chapterTitle: chapter.title,
  };
}

/**
 * Pick 3 to 5 key words with short meanings for each lesson page that has none yet. Uses page
 * text only (no PDF). Saved straight onto the pages, like animations: check them on each page.
 */
export async function addChapterKeyTerms(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(idFrom(form, "chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const provider = aiProvider();
  if (!provider) return { error: "AI drafting isn't switched on yet. Add GEMINI_API_KEY to the server's environment variables." };

  const { data: chapter, error } = await supabase
    .from("chapters")
    .select(
      "chapter_number, title, curriculum_versions(board, grade, subject, textbook), sections(sequence, lesson_pages(id, sequence, title, teaching_text, key_terms, kind))",
    )
    .eq("id", chapterId.data)
    .maybeSingle();
  if (error) return friendly(error, "key word");
  if (!chapter) return { error: "That chapter no longer exists." };
  const pages = [...chapter.sections]
    .sort((a, b) => a.sequence - b.sequence)
    .flatMap((s) => [...s.lesson_pages].sort((a, b) => a.sequence - b.sequence))
    .filter((p) => p.kind === "teaching" && parseKeyTerms(p.key_terms).length === 0)
    .map((p) => ({ id: p.id, title: p.title, teachingText: p.teaching_text }));
  if (pages.length === 0) return { ok: true, at: Date.now(), message: "Every lesson page already has key words." };

  let found;
  try {
    found = await findKeyTerms(provider, chapterContext(chapter), pages);
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI key terms failed", e);
    return { error: "Finding key words failed. Please try again." };
  }

  let saved = 0;
  for (const [id, terms] of found) {
    if (terms.length === 0) continue;
    const { error: updateError } = await supabase.from("lesson_pages").update({ key_terms: terms }).eq("id", id);
    if (updateError) return friendly(updateError, "key word");
    saved += 1;
  }
  revalidatePath("/", "layout");
  return {
    ok: true,
    at: Date.now(),
    message: `Added key words to ${saved} of ${pages.length} lesson pages. You can change them on each page.`,
  };
}

/**
 * Top up every section's quick-check questions to QUIZ_POOL_TARGET, written by AI from the
 * section's lesson pages (no PDF). New questions are drafts until an admin publishes them.
 */
export async function addSectionQuizQuestions(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(idFrom(form, "chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const provider = aiProvider();
  if (!provider) return { error: "AI drafting isn't switched on yet. Add GEMINI_API_KEY to the server's environment variables." };

  const { data: chapter, error } = await supabase
    .from("chapters")
    .select(
      "chapter_number, title, curriculum_versions(board, grade, subject, textbook), sections(id, section_code, title, sequence, lesson_pages(sequence, title, teaching_text, content_status)), quiz_questions(sequence, prompt, section_id, content_status)",
    )
    .eq("id", chapterId.data)
    .maybeSingle();
  if (error) return friendly(error, "quiz question");
  if (!chapter) return { error: "That chapter no longer exists." };

  const live = chapter.quiz_questions.filter((q) => q.content_status !== "retired");
  const sections = [...chapter.sections]
    .sort((a, b) => a.sequence - b.sequence)
    .map((s) => {
      const existing = live.filter((q) => q.section_id === s.id).map((q) => q.prompt);
      // Rejected questions don't count, but the AI shouldn't write them again either.
      const rejected = chapter.quiz_questions
        .filter((q) => q.section_id === s.id && q.content_status === "retired")
        .map((q) => q.prompt);
      return {
        id: s.id,
        code: s.section_code,
        title: s.title,
        pages: [...s.lesson_pages]
          .filter((p) => p.content_status !== "retired")
          .sort((a, b) => a.sequence - b.sequence)
          .map((p) => ({ title: p.title, teachingText: p.teaching_text })),
        existingPrompts: [...existing, ...rejected],
        needed: Math.max(0, QUIZ_POOL_TARGET - existing.length),
      };
    })
    .filter((s) => s.needed > 0 && s.pages.length > 0);
  if (sections.length === 0) {
    return { ok: true, at: Date.now(), message: `Every section already has ${QUIZ_POOL_TARGET} quick-check questions.` };
  }

  let questions;
  try {
    questions = await draftSectionQuestions(provider, chapterContext(chapter), sections);
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI section questions failed", e);
    return { error: "Writing the questions failed. Please try again." };
  }
  if (questions.length === 0) return { error: "The AI didn't write any usable questions. Please try again." };

  let sequence = Math.max(0, ...chapter.quiz_questions.map((q) => q.sequence));
  const { error: insertError } = await supabase.from("quiz_questions").insert(
    questions.map((q) => ({
      chapter_id: chapterId.data,
      section_id: q.section_id,
      sequence: ++sequence,
      prompt: q.prompt,
      options: q.options,
      correct_option: q.correct_option,
      explanation: q.explanation,
      difficulty: q.difficulty,
      source: "ai_draft" as const,
      content_status: "draft" as const,
    })),
  );
  if (insertError) return friendly(insertError, "quiz question");
  revalidatePath("/", "layout");
  return {
    ok: true,
    at: Date.now(),
    message: `Wrote ${questions.length} quick-check questions for ${sections.length} sections. They're drafts: check them, then publish.`,
  };
}

/**
 * Second AI pass over a chapter's draft questions: rejects (retires) ones about the book's design,
 * trivia, wrong or unclear answers, keeping the reason on the question. Nothing is published.
 */
export async function checkChapterQuestions(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(idFrom(form, "chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const provider = aiProvider();
  if (!provider) return { error: "AI drafting isn't switched on yet. Add GEMINI_API_KEY to the server's environment variables." };

  const { data: chapter, error } = await supabase
    .from("chapters")
    .select(
      "chapter_number, title, curriculum_versions(board, grade, subject, textbook), sections(id, title, sequence, lesson_pages(sequence, title, teaching_text, content_status)), quiz_questions(id, sequence, prompt, options, correct_option, explanation, section_id, content_status)",
    )
    .eq("id", chapterId.data)
    .maybeSingle();
  if (error) return friendly(error, "quiz question");
  if (!chapter) return { error: "That chapter no longer exists." };
  const drafts = chapter.quiz_questions
    .filter((q) => q.content_status === "draft" || q.content_status === "review")
    .sort((a, b) => a.sequence - b.sequence);
  if (drafts.length === 0) return { ok: true, at: Date.now(), message: "No draft questions to check." };
  const sections = [...chapter.sections].sort((a, b) => a.sequence - b.sequence);
  const titles = new Map(sections.map((s) => [s.id, s.title]));
  const lessonText = sections
    .flatMap((s) =>
      [...s.lesson_pages]
        .filter((p) => p.content_status !== "retired")
        .sort((a, b) => a.sequence - b.sequence)
        .map((p) => `${s.title} / ${p.title}: ${p.teaching_text.slice(0, 900)}`),
    )
    .join("\n\n");

  let rejected;
  try {
    rejected = await checkQuestions(
      provider,
      chapterContext(chapter),
      drafts.map((q) => ({
        id: q.id,
        prompt: q.prompt,
        options: Array.isArray(q.options) ? q.options.map(String) : [],
        correctOption: q.correct_option,
        explanation: q.explanation,
        sectionTitle: q.section_id ? titles.get(q.section_id) ?? null : null,
      })),
      lessonText,
    );
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI question check failed", e);
    return { error: "Checking the questions failed. Please try again." };
  }

  for (const [id, problem] of rejected) {
    const q = drafts.find((d) => d.id === id)!;
    const { error: updateError } = await supabase
      .from("quiz_questions")
      .update({ content_status: "retired", explanation: withAiCheckNote(q.explanation, problem) })
      .eq("id", id);
    if (updateError) return friendly(updateError, "quiz question");
  }
  revalidatePath("/", "layout");
  return {
    ok: true,
    at: Date.now(),
    message: `Checked ${drafts.length} draft questions: rejected ${rejected.size}, ${drafts.length - rejected.size} left for you to review.`,
  };
}
