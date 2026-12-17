import "server-only";
import { parseKeyTerms, type KeyTerm } from "@/lib/lesson/key-terms";
import { parseVisual, type LessonVisual } from "@/lib/lesson/visual";
import { parseSummary, type SummarySheet } from "@/lib/lesson/summary";
import { isPageKind, parseProblem, type PageKind, type Problem } from "@/lib/lesson/practice";
import type { ServerSupabase } from "@/lib/supabase/server";

export type LessonPage = {
  id: string;
  sectionId: string;
  sequence: number;
  title: string;
  teachingText: string;
  practicalExample: string | null;
  activity: string | null;
  keyPoint: string | null;
  formula: string | null;
  visual: LessonVisual | null;
  keyTerms: KeyTerm[];
  /** Teaching page, or a Maths problem page (worked example, your turn, mistake, practice). */
  kind: PageKind;
  /** The problem of a problem page; null on teaching pages. */
  problem: Problem | null;
};

export type Section = {
  id: string;
  code: string;
  title: string;
  sequence: number;
  pages: LessonPage[];
};

export type ChapterWithLessons = {
  id: string;
  title: string;
  slug: string;
  chapterNumber: number;
  sections: Section[];
};

/**
 * Published curriculum tree (RLS hides anything unpublished from learners).
 * `includeDrafts` also lists draft and review subjects, for an admin previewing them; RLS only
 * returns those to admins and content editors.
 */
export async function listCurriculum(
  supabase: ServerSupabase,
  filters: { grade?: string; subject?: string; includeDrafts?: boolean } = {},
) {
  let query = supabase
    .from("curriculum_versions")
    .select("id, board, grade, subject, textbook, version, status, chapters(id, chapter_number, title, slug, sequence)")
    .order("status", { ascending: false }) // published before review before draft
    .order("sequence", { referencedTable: "chapters" });
  query = filters.includeDrafts
    ? query.in("status", ["published", "review", "draft"])
    : query.eq("status", "published");
  if (filters.grade) query = query.eq("grade", filters.grade);
  if (filters.subject) query = query.ilike("subject", filters.subject);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// Learner view: only published subjects and published pages. Admins can read drafts through RLS,
// so these filters keep drafts out of the lesson player for them too.
const CHAPTER_SELECT =
  "id, title, slug, chapter_number, curriculum_versions!inner(status), sections(id, section_code, title, sequence, lesson_pages(id, section_id, sequence, title, teaching_text, practical_example, activity, key_point, formula, visual, key_terms, kind, problem))";

type ChapterRow = {
  id: string;
  title: string;
  slug: string;
  chapter_number: number;
  sections: Array<{
    id: string;
    section_code: string;
    title: string;
    sequence: number;
    lesson_pages: Array<{
      id: string;
      section_id: string;
      sequence: number;
      title: string;
      teaching_text: string;
      practical_example: string | null;
      activity: string | null;
      key_point: string | null;
      formula: string | null;
      visual: unknown;
      key_terms: unknown;
      kind: string;
      problem: unknown;
    }>;
  }>;
};

function mapChapter(row: ChapterRow): ChapterWithLessons {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    chapterNumber: row.chapter_number,
    sections: [...row.sections]
      .sort((a, b) => a.sequence - b.sequence)
      .map((s) => ({
        id: s.id,
        code: s.section_code,
        title: s.title,
        sequence: s.sequence,
        pages: [...s.lesson_pages]
          .sort((a, b) => a.sequence - b.sequence)
          .map((p) => ({
            id: p.id,
            sectionId: p.section_id,
            sequence: p.sequence,
            title: p.title,
            teachingText: p.teaching_text,
            practicalExample: p.practical_example,
            activity: p.activity,
            keyPoint: p.key_point,
            formula: p.formula,
            visual: parseVisual(p.visual),
            keyTerms: parseKeyTerms(p.key_terms),
            kind: isPageKind(p.kind) ? p.kind : "teaching",
            problem: isPageKind(p.kind) ? parseProblem(p.kind, p.problem) : null,
          })),
      })),
  };
}

/** Pages are always published-only. `includeDrafts` lets an admin open chapters of an unpublished subject. */
function publishedOnly<
  Q extends {
    eq(column: string, value: string): Q;
    neq(column: string, value: string): Q;
  },
>(query: Q, includeDrafts = false): Q {
  const pages = query.eq("sections.lesson_pages.content_status", "published");
  return includeDrafts
    ? pages.neq("curriculum_versions.status", "retired")
    : pages.eq("curriculum_versions.status", "published");
}

export async function getChapterById(supabase: ServerSupabase, id: string) {
  const { data, error } = await publishedOnly(
    supabase.from("chapters").select(CHAPTER_SELECT).eq("id", id),
  ).maybeSingle();
  if (error) throw error;
  return data ? mapChapter(data as unknown as ChapterRow) : null;
}

export async function getChapterBySlug(supabase: ServerSupabase, slug: string, opts: { includeDrafts?: boolean } = {}) {
  const { data, error } = await publishedOnly(
    supabase.from("chapters").select(CHAPTER_SELECT).eq("slug", slug),
    opts.includeDrafts,
  )
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? mapChapter(data as unknown as ChapterRow) : null;
}

/** Pages in reading order across sections, with a global order index. */
export function flattenPages(chapter: ChapterWithLessons) {
  let order = 0;
  return chapter.sections.flatMap((s) => s.pages.map((p) => ({ ...p, sectionCode: s.code, order: order++ })));
}

/** Published chapters with their published pages, for several subjects at once, in reading order. */
export async function listChapterTrees(
  supabase: ServerSupabase,
  versionIds: string[],
  opts: { includeDrafts?: boolean } = {},
) {
  if (versionIds.length === 0) return [];
  const { data, error } = await publishedOnly(
    supabase
      .from("chapters")
      .select(`curriculum_version_id, sequence, ${CHAPTER_SELECT}`)
      .in("curriculum_version_id", versionIds),
    opts.includeDrafts,
  ).order("sequence");
  if (error) throw error;
  return (data as unknown as Array<ChapterRow & { curriculum_version_id: string }>).map((row) => ({
    versionId: row.curriculum_version_id,
    chapter: mapChapter(row),
  }));
}

/**
 * A chapter's summary sheet, or null. Learners only ever get a published one (RLS); an admin
 * previewing drafts also sees a draft sheet.
 */
export async function getChapterSummary(
  supabase: ServerSupabase,
  chapterId: string,
  opts: { includeDrafts?: boolean } = {},
): Promise<{ sheet: SummarySheet; status: string } | null> {
  let query = supabase.from("chapter_summaries").select("sheet, content_status").eq("chapter_id", chapterId);
  query = opts.includeDrafts ? query.neq("content_status", "retired") : query.eq("content_status", "published");
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  const sheet = data ? parseSummary(data.sheet) : null;
  return sheet && data ? { sheet, status: data.content_status } : null;
}
