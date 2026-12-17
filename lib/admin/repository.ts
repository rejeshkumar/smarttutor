import "server-only";
import type { ServerSupabase } from "@/lib/supabase/server";

/** Subjects (curriculum versions) for one class, with chapter counts, in every status. */
export async function listSubjectsForGrade(supabase: ServerSupabase, grade: string) {
  const { data, error } = await supabase
    .from("curriculum_versions")
    .select("id, board, grade, subject, textbook, edition, version, status, chapters(count)")
    .eq("grade", grade)
    .order("subject")
    .order("version");
  if (error) throw error;
  return data.map((v) => ({
    ...v,
    chapterCount: (v.chapters as unknown as Array<{ count: number }>)[0]?.count ?? 0,
  }));
}

/** Number of subjects per class, for the class tabs. */
export async function countSubjectsByGrade(supabase: ServerSupabase) {
  const { data, error } = await supabase.from("curriculum_versions").select("grade");
  if (error) throw error;
  const counts = new Map<string, number>();
  for (const row of data) counts.set(row.grade, (counts.get(row.grade) ?? 0) + 1);
  return counts;
}

export async function getSubject(supabase: ServerSupabase, id: string) {
  const { data, error } = await supabase
    .from("curriculum_versions")
    .select(
      "id, board, grade, subject, textbook, edition, version, status, chapters(id, chapter_number, title, slug, sequence, sections(count), chapter_source_documents(chapter_id), ai_questions:quiz_questions(count), no_visual:sections(lesson_pages(id)), chapter_summaries(content_status))",
    )
    .eq("id", id)
    .eq("chapters.ai_questions.source", "ai_draft")
    .is("chapters.no_visual.lesson_pages.visual", null)
    .eq("chapters.no_visual.lesson_pages.kind", "teaching")
    .order("chapter_number", { referencedTable: "chapters" })
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    ...data,
    chapters: data.chapters.map((c) => ({
      ...c,
      sectionCount: (c.sections as unknown as Array<{ count: number }>)[0]?.count ?? 0,
      hasPdf: c.chapter_source_documents !== null,
      // A chapter counts as AI-drafted once it has AI quiz questions (every draft adds some).
      aiDrafted: ((c.ai_questions as unknown as Array<{ count: number }>)[0]?.count ?? 0) > 0,
      pagesWithoutVisual: c.no_visual.reduce((n, s) => n + s.lesson_pages.length, 0),
      summaryStatus: c.chapter_summaries?.content_status ?? null,
    })),
  };
}

export async function getChapterForAdmin(supabase: ServerSupabase, id: string) {
  const { data, error } = await supabase
    .from("chapters")
    .select(
      `id, chapter_number, title, slug, curriculum_version_id,
       curriculum_versions(id, grade, subject, board, status),
       chapter_source_documents(storage_path, file_name, size_bytes, uploaded_at),
       sections(id, section_code, title, sequence, source_page_start, source_page_end,
         lesson_pages(id, sequence, title, content_status, source, visual, key_terms, kind)),
       quiz_questions(id, sequence, prompt, content_status, source, section_id)`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    ...data,
    sections: [...data.sections]
      .sort((a, b) => a.sequence - b.sequence)
      .map((s) => ({ ...s, lesson_pages: [...s.lesson_pages].sort((a, b) => a.sequence - b.sequence) })),
    quiz_questions: [...data.quiz_questions].sort((a, b) => a.sequence - b.sequence),
  };
}

export async function getLessonPageForAdmin(supabase: ServerSupabase, id: string) {
  const { data, error } = await supabase
    .from("lesson_pages")
    .select(
      `id, section_id, sequence, title, teaching_text, practical_example, activity, key_point, formula,
       printed_page_ref, content_status, source, visual, key_terms, kind, problem,
       sections(id, section_code, title, chapter_id, chapters(id, title, chapter_number,
         curriculum_versions(id, grade, subject)))`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getQuizQuestionForAdmin(supabase: ServerSupabase, id: string) {
  const { data, error } = await supabase
    .from("quiz_questions")
    .select(
      `id, chapter_id, section_id, sequence, prompt, options, correct_option, explanation, difficulty,
       content_status, source,
       chapters(id, title, chapter_number, sections(id, section_code, title, sequence),
         curriculum_versions(id, grade, subject))`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Short-lived link for an admin to open a chapter's textbook PDF. */
export async function textbookPdfUrl(supabase: ServerSupabase, path: string) {
  const { data } = await supabase.storage.from("textbooks").createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

/** Every quiz question of a subject, for the fast review list, in chapter and section order. */
export async function getSubjectQuestions(supabase: ServerSupabase, id: string) {
  const { data, error } = await supabase
    .from("curriculum_versions")
    .select(
      `id, grade, subject, textbook,
       chapters(id, chapter_number, title,
         sections(id, section_code, title, sequence),
         quiz_questions(id, sequence, prompt, options, correct_option, explanation, content_status, source, section_id))`,
    )
    .eq("id", id)
    .order("chapter_number", { referencedTable: "chapters" })
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    ...data,
    chapters: data.chapters.map((c) => {
      const sections = [...c.sections].sort((a, b) => a.sequence - b.sequence);
      const order = new Map(sections.map((s, i) => [s.id, i]));
      return {
        ...c,
        sections,
        quiz_questions: [...c.quiz_questions].sort(
          (a, b) =>
            (order.get(a.section_id ?? "") ?? 999) - (order.get(b.section_id ?? "") ?? 999) || a.sequence - b.sequence,
        ),
      };
    }),
  };
}
