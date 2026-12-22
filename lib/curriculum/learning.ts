import "server-only";
import { cookies } from "next/headers";
import type { SubjectGroup } from "@/components/learn/SubjectChapters";
import { getAdminPreview } from "@/lib/curriculum/preview";
import { flattenPages, listChapterTrees, listCurriculum } from "@/lib/curriculum/repository";
import { SUBJECT_COOKIE, pickSubject } from "@/lib/curriculum/subject-choice";
import { indiaDay } from "@/lib/parent/report";
import { pickContinue, type ContinueChapter } from "@/lib/progress/continue";
import { completionRatio } from "@/lib/progress/resume";
import type { StudentSummary } from "@/lib/students/active";
import type { ServerSupabase } from "@/lib/supabase/server";

/**
 * A learner's subjects with progress, and the page to continue from. Used by Home and Learn.
 * Each learner sees only the subjects configured for their own class. An admin can preview
 * another class, and subjects that are not published yet (see the profile menu).
 */
export async function loadLearning(supabase: ServerSupabase, active: StudentSummary, admin: boolean, now: Date) {
  const preview = admin ? await getAdminPreview(supabase, true) : null;
  const grade = preview?.grade ?? active.gradeLevel;
  const includeDrafts = preview?.drafts ?? false;
  const curriculum = await listCurriculum(supabase, { grade, includeDrafts });
  const [{ data: progress }, trees] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select("lesson_page_id, completion_status, last_seen_at, completed_at, chapter_id")
      .eq("student_id", active.id),
    listChapterTrees(
      supabase,
      curriculum.map((v) => v.id),
      { includeDrafts },
    ),
  ]);
  const rows = progress ?? [];
  const refs = rows.map((p) => ({
    chapterId: p.chapter_id,
    lessonPageId: p.lesson_page_id,
    completionStatus: p.completion_status,
    lastSeenAt: p.last_seen_at,
  }));

  const ratio = new Map<string, number>(); // chapter id -> share of its pages done
  const lastActivity = new Map<string, string>(); // curriculum version id -> latest last_seen_at
  const chapters: ContinueChapter[] = [];
  for (const version of curriculum) {
    for (const p of refs) {
      if (version.chapters.some((c) => c.id === p.chapterId) && p.lastSeenAt > (lastActivity.get(version.id) ?? "")) {
        lastActivity.set(version.id, p.lastSeenAt);
      }
    }
    for (const { chapter } of trees.filter((t) => t.versionId === version.id)) {
      const own = refs.filter((p) => p.chapterId === chapter.id);
      ratio.set(chapter.id, completionRatio(flattenPages(chapter), own));
      chapters.push({
        id: chapter.id,
        slug: chapter.slug,
        number: chapter.chapterNumber,
        title: chapter.title,
        subjectId: version.id,
        subject: version.subject,
        sections: chapter.sections.map((s) => ({ id: s.id, code: s.code, title: s.title, pages: s.pages })),
      });
    }
  }
  const resume = pickContinue(chapters, refs);

  const groups: SubjectGroup[] = curriculum.map((version) => ({
    id: version.id,
    subject: version.subject,
    textbook: version.textbook,
    board: version.board,
    grade: version.grade,
    draft: version.status !== "published",
    chapters: version.chapters.map((ch) => ({
      id: ch.id,
      slug: ch.slug,
      number: ch.chapter_number,
      title: ch.title,
      pct: Math.round((ratio.get(ch.id) ?? 0) * 100),
      current: resume?.started === true && resume.chapter.slug === ch.slug,
    })),
  }));
  const remembered = (await cookies()).get(SUBJECT_COOKIE)?.value;
  const initialSubjectId = pickSubject(
    groups.map((g) => ({ id: g.id, subject: g.subject, lastActivity: lastActivity.get(g.id) ?? null })),
    remembered ? decodeURIComponent(remembered) : undefined,
  );

  const today = indiaDay(now);
  return {
    grade,
    includeDrafts,
    previewing: preview !== null && (grade !== active.gradeLevel || includeDrafts),
    groups,
    initialSubjectId,
    resume,
    pagesToday: rows.filter((p) => p.completed_at && indiaDay(new Date(p.completed_at)) === today).length,
    lastSeenAt: rows.reduce<string | null>((a, p) => (!a || p.last_seen_at > a ? p.last_seen_at : a), null),
  };
}
