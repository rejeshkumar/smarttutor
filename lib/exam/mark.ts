import "server-only";
import { after } from "next/server";
import { alertOutOfCredit, isOutOfCredit } from "@/lib/ai/credit-alert";
import { AiProviderError, aiProvider } from "@/lib/ai/provider";
import { markWrittenAnswers, type AnswerToMark } from "@/lib/ai/exam";
import { PAID_NOTE, featureRule, mayUse, studentOnPaidPlan } from "@/lib/billing/access";
import { downloadPhotos, parseAnswerPhotos } from "@/lib/exam/photos";
import { blankMark, isBlankAnswer, parseMarkingPoints, type Marking } from "@/lib/exam/paper";
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { ServerSupabase } from "@/lib/supabase/server";

export type MarkResult = { ok: true } | { ok: false; error: string };

/**
 * Mark the written answers of a submitted chapter test with AI and save the marks.
 *
 * The signed-in user must be able to read the attempt (the learner, a parent or a teacher), which
 * Row Level Security checks. The marks are then written with the server secret key, because
 * learners can't write their own marks. Blank answers get 0 without asking the AI. Already
 * marked papers are left alone, so pressing the button twice costs nothing.
 */
export async function markExamAttempt(supabase: ServerSupabase, attemptId: string): Promise<MarkResult> {
  const { data: visible } = await supabase.from("exam_attempts").select("id").eq("id", attemptId).maybeSingle();
  if (!visible) return { ok: false, error: "That test wasn't found." };

  const admin = createAdminSupabase();
  if (!admin) return { ok: false, error: "Marking isn't set up on this server yet (SUPABASE_SECRET_KEY is missing)." };

  const { data: attempt, error } = await admin
    .from("exam_attempts")
    .select("id, student_id, chapter_id, written_ids, answers, answer_photos, submitted_at, marked_at, mcq_score")
    .eq("id", attemptId)
    .maybeSingle();
  if (error || !attempt) {
    console.error("exam marking: read attempt failed", error);
    return { ok: false, error: "Couldn't read the test. Please try again." };
  }
  if (!attempt.submitted_at) return { ok: false, error: "Hand in the test first." };
  if (attempt.marked_at) return { ok: true };

  // Paid-only when the owner switches it on (/admin/plans), after the free tests.
  const rule = await featureRule(admin, "chapter_tests");
  if (rule.mode === "paid" && !(await studentOnPaidPlan(admin, attempt.student_id))) {
    const { count: marked } = await admin
      .from("exam_attempts")
      .select("id", { count: "exact", head: true })
      .eq("student_id", attempt.student_id)
      .not("marked_at", "is", null);
    if (!mayUse(rule, false, marked ?? 0)) return { ok: false, error: `Marking written answers: ${PAID_NOTE}` };
  }

  const [{ data: questions, error: qError }, { data: chapter, error: cError }] = await Promise.all([
    admin.from("exam_questions").select("id, marks, prompt, model_answer, marking_points").in("id", attempt.written_ids),
    admin
      .from("chapters")
      .select("chapter_number, title, curriculum_versions(board, grade, subject, textbook)")
      .eq("id", attempt.chapter_id)
      .maybeSingle(),
  ]);
  if (qError || cError || !questions || !chapter) {
    console.error("exam marking: read questions failed", qError ?? cError);
    return { ok: false, error: "Couldn't read the questions. Please try again." };
  }

  const answers = (attempt.answers ?? {}) as Record<string, unknown>;
  const photos = parseAnswerPhotos(attempt.answer_photos);
  const marking: Marking = {};
  const toMark: AnswerToMark[] = [];
  for (const id of attempt.written_ids) {
    const q = questions.find((x) => x.id === id);
    if (!q) continue;
    const scheme = parseMarkingPoints(q.marking_points);
    const answer = answers[id];
    const photoPaths = photos[id] ?? [];
    const typed = isBlankAnswer(answer) ? "" : String(answer);
    if ((!typed && photoPaths.length === 0) || scheme.length === 0) {
      marking[id] = blankMark(scheme);
      continue;
    }
    const images = photoPaths.length > 0 ? await downloadPhotos(admin, photoPaths) : [];
    if (!typed && images.length === 0) {
      return { ok: false, error: "Couldn't open the photos of your answers. Please try again." };
    }
    toMark.push({ id, marks: q.marks, prompt: q.prompt, modelAnswer: q.model_answer, scheme, answer: typed, photos: images });
  }

  if (toMark.length > 0) {
    const provider = aiProvider();
    if (!provider) return { ok: false, error: "AI marking isn't switched on yet. Add GEMINI_API_KEY to the server." };
    const subject = chapter.curriculum_versions;
    try {
      const marks = await markWrittenAnswers(
        provider,
        {
          board: subject.board,
          grade: subject.grade,
          subject: subject.subject,
          textbook: subject.textbook,
          chapterNumber: chapter.chapter_number,
          chapterTitle: chapter.title,
        },
        toMark,
      );
      for (const [id, m] of marks) marking[id] = m;
    } catch (e) {
      if (isOutOfCredit(e)) {
        console.error("exam marking: AI out of credit", e.message);
        after(() => alertOutOfCredit(e, "handing in a chapter test"));
        return {
          ok: false,
          error: "Marking is taking a short break. Your answers are saved: come back later today and press \"Mark my answers\".",
        };
      }
      if (e instanceof AiProviderError) return { ok: false, error: e.message };
      console.error("exam marking: AI failed", e);
      return { ok: false, error: "Marking failed. Please try again." };
    }
  }

  const written = Object.values(marking).reduce((n, m) => n + m.awarded, 0);
  const { error: saveError } = await admin
    .from("exam_attempts")
    .update({
      marking,
      written_score: written,
      score: (attempt.mcq_score ?? 0) + written,
      marked_at: new Date().toISOString(),
    })
    .eq("id", attemptId)
    .is("marked_at", null);
  if (saveError) {
    console.error("exam marking: save failed", saveError);
    return { ok: false, error: "Couldn't save the marks. Please try again." };
  }
  return { ok: true };
}
