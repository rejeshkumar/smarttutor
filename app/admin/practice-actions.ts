"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { adminSupabase } from "@/lib/admin/auth";
import { TEXTBOOK_BUCKET } from "@/lib/admin/validation";
import { draftMathsPractice, PRACTICE_PAGE_ORDER, type SectionForPractice } from "@/lib/ai/maths-practice";
import { AiProviderError, aiProvider } from "@/lib/ai/provider";
import { isMathsSubject } from "@/lib/exam/subject-style";
import type { ActionState } from "./actions";

/** Sections per AI call, so one call stays well inside the 300 s function limit. */
const PRACTICE_BATCH = 2;

/**
 * Maths only: add worked examples, a "your turn" problem, a common mistake and a practice set to
 * each section that has none yet, written by AI from the textbook PDF and the section's teaching
 * pages. A few sections per call (the admin's page calls again while `remaining` > 0). Every new
 * page is a draft after the section's teaching pages: nothing shows to learners until published.
 */
export async function addMathsPractice(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return { error: "You need admin access to change the curriculum." };
  const chapterId = z.uuid().safeParse(form.get("chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const provider = aiProvider();
  if (!provider) return { error: "AI drafting isn't switched on yet. Add GEMINI_API_KEY to the server's environment variables." };

  const { data: chapter, error } = await supabase
    .from("chapters")
    .select(
      "chapter_number, title, curriculum_versions(board, grade, subject, textbook), chapter_source_documents(storage_path, file_name), sections(id, section_code, title, sequence, lesson_pages(sequence, title, teaching_text, content_status, kind))",
    )
    .eq("id", chapterId.data)
    .maybeSingle();
  if (error) {
    console.error("maths practice: chapter read failed", error);
    return { error: "Couldn't read the chapter. Please try again." };
  }
  if (!chapter) return { error: "That chapter no longer exists." };
  const subject = chapter.curriculum_versions;
  if (!isMathsSubject(subject.subject)) return { error: "Worked examples are for Maths subjects only." };
  const pdf = chapter.chapter_source_documents;
  if (!pdf) return { error: "Upload the chapter's textbook PDF first." };

  // A section is done once it has any problem page, even a rejected (retired) one, so a run never
  // writes the same section twice. Delete its problem pages to have them written again.
  const todo: Array<SectionForPractice & { lastSequence: number }> = [...chapter.sections]
    .sort((a, b) => a.sequence - b.sequence)
    .filter((s) => !s.lesson_pages.some((p) => p.kind !== "teaching"))
    .map((s) => {
      const teaching = [...s.lesson_pages]
        .filter((p) => p.content_status !== "retired")
        .sort((a, b) => a.sequence - b.sequence);
      return {
        id: s.id,
        code: s.section_code,
        title: s.title,
        pages: teaching.map((p) => ({ title: p.title, teachingText: p.teaching_text })),
        lastSequence: Math.max(0, ...s.lesson_pages.map((p) => p.sequence)),
      };
    })
    .filter((s) => s.pages.length > 0);
  if (todo.length === 0) {
    return { ok: true, at: Date.now(), saved: 0, remaining: 0, message: "Every section already has worked examples." };
  }
  const batch = todo.slice(0, PRACTICE_BATCH);

  const { data: file, error: downloadError } = await supabase.storage.from(TEXTBOOK_BUCKET).download(pdf.storage_path);
  if (downloadError || !file) return { error: "Couldn't open the uploaded PDF. Try uploading it again." };

  let pages;
  try {
    pages = await draftMathsPractice(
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
    console.error("AI maths practice failed", e);
    return { error: "Writing the worked examples failed. Please try again." };
  }

  let saved = 0;
  let sectionsDone = 0;
  for (const section of batch) {
    const mine = pages
      .filter((p) => p.sectionId === section.id)
      // Keep the learning order even if the AI mixed it up: examples, your turn, mistake, practice.
      .sort((a, b) => PRACTICE_PAGE_ORDER.indexOf(a.kind) - PRACTICE_PAGE_ORDER.indexOf(b.kind));
    if (mine.length === 0) continue;
    const { error: insertError } = await supabase.from("lesson_pages").insert(
      mine.map((p, i) => ({
        section_id: section.id,
        sequence: section.lastSequence + i + 1,
        title: p.title,
        teaching_text: p.intro,
        kind: p.kind,
        problem: p.problem,
        source: "ai_draft",
        content_status: "draft" as const,
      })),
    );
    if (insertError) {
      console.error("maths practice: insert failed", insertError);
      return { error: "Saving the worked examples failed. Please try again.", saved, remaining: todo.length - sectionsDone };
    }
    saved += mine.length;
    sectionsDone += 1;
  }
  revalidatePath("/", "layout");
  // Sections the AI returned nothing for stay to do; the caller stops when a call saves nothing.
  const remaining = todo.length - sectionsDone;
  return {
    ok: true,
    at: Date.now(),
    saved,
    remaining,
    message:
      remaining > 0
        ? `Added ${saved} worked-example and practice pages to ${sectionsDone} sections; ${remaining} sections still to go.`
        : `Added ${saved} worked-example and practice pages. They're drafts: check each one against the book, then publish.`,
  };
}
