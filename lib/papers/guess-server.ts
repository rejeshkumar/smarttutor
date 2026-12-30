import "server-only";
import { previewIncludesDrafts } from "@/lib/curriculum/preview";
import { isScienceSubject } from "@/lib/exam/subject-style";
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { ServerSupabase } from "@/lib/supabase/server";
import { GUESS_PAPER_MARKS, GUESS_PAPER_MINUTES, guessId, guessToBoardPaper, parseGuessPaper, type GuessPaper } from "./guess";
import { savePaper, type MakePaperResult } from "./make";
import { BANK_PAPERS_PER_DAY } from "./paper";

/**
 * The guess papers for a class, in order: published ones, and drafts too for an admin previewing
 * drafts. They hold the answers, so pass learners only what practiceQuestions() makes of them.
 */
export async function loadGuessPapers(supabase: ServerSupabase, grade: string): Promise<GuessPaper[]> {
  const admin = createAdminSupabase();
  if (!admin) return [];
  const drafts = await previewIncludesDrafts(supabase);
  const { data, error } = await admin
    .from("guess_papers")
    .select("content")
    .eq("grade", grade)
    .eq("subject", "science")
    .in("status", drafts ? ["published", "draft"] : ["published"])
    .order("number");
  // The table isn't in this database yet (migration 0032): the page works as it did before.
  if (error) {
    console.error("guess papers: read failed", error.message);
    return [];
  }
  return data.flatMap((row) => parseGuessPaper(row.content) ?? []);
}

/**
 * Give a learner a guess paper to sit. The signed-in user must be able to see the learner (Row
 * Level Security decides). A paper the learner hasn't handed in yet is opened again, not copied.
 */
export async function makeGuessPaper(supabase: ServerSupabase, input: { studentId: string; subjectId: string; number: number }): Promise<MakePaperResult> {
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { ok: false, error: "Please sign in again." };

  const includeDrafts = await previewIncludesDrafts(supabase);
  const [{ data: student }, { data: subject }] = await Promise.all([
    supabase.from("students").select("id, grade_level").eq("id", input.studentId).maybeSingle(),
    supabase.from("curriculum_versions").select("id, grade, subject, status, chapters(id, chapter_number, title)").eq("id", input.subjectId).maybeSingle(),
  ]);
  if (!student) return { ok: false, error: "That learner wasn't found." };
  if (!subject || !isScienceSubject(subject.subject) || (subject.status !== "published" && !(includeDrafts && subject.status !== "retired"))) {
    return { ok: false, error: "That subject wasn't found." };
  }
  if (subject.grade !== student.grade_level && !includeDrafts) return { ok: false, error: `That book isn't for Class ${student.grade_level}.` };

  const admin = createAdminSupabase();
  if (!admin) return { ok: false, error: "Papers aren't set up on this server yet (SUPABASE_SECRET_KEY is missing)." };
  const guess = (await loadGuessPapers(supabase, subject.grade)).find((p) => p.number === input.number);
  if (!guess) return { ok: false, error: "That guess paper isn't available now." };

  const { data: open } = await admin
    .from("board_style_papers")
    .select("id")
    .eq("student_id", student.id)
    .eq("paper->bank->>0", guessId(guess.number))
    .is("submitted_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (open) return { ok: true, id: open.id };

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("board_style_papers")
    .select("id", { count: "exact", head: true })
    .eq("student_id", student.id)
    .gte("created_at", since);
  if ((count ?? 0) >= BANK_PAPERS_PER_DAY) {
    return { ok: false, error: `That's ${BANK_PAPERS_PER_DAY} new papers in a day. Finish one of them, or start another tomorrow.` };
  }

  const book = subject.chapters.map((c) => ({ id: c.id, number: c.chapter_number, title: c.title }));
  const { paper, key, chapterIds } = guessToBoardPaper(guess, subject.grade, book);
  if (chapterIds.length === 0) return { ok: false, error: "This book's chapters aren't in SmartTutor yet." };
  return savePaper(admin, {
    studentId: student.id,
    setBy: userId,
    subjectId: subject.id,
    chapterIds,
    title: `${subject.subject} · ${guess.title} · ${GUESS_PAPER_MARKS} marks`,
    level: "standard",
    total: GUESS_PAPER_MARKS,
    minutes: GUESS_PAPER_MINUTES,
    paper,
    key,
  });
}
