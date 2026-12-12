"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { adminSupabase } from "@/lib/admin/auth";
import { draftExamQuestions } from "@/lib/ai/exam";
import { AiProviderError, aiProvider } from "@/lib/ai/provider";
import { isMathsSubject, looksLikeTheoryQuestion } from "@/lib/exam/subject-style";
import { WRITTEN_POOL_TARGET, fitMarkingPoints, markingPointsFromLines } from "@/lib/exam/paper";
import type { ActionState } from "./actions";

const NOT_ALLOWED: ActionState = { error: "You need admin access to change the curriculum." };
const NO_AI: ActionState = { error: "AI drafting isn't switched on yet. Add GEMINI_API_KEY to the server's environment variables." };

function done(message?: string): ActionState {
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now(), message };
}

function failed(error: unknown, what: string): ActionState {
  console.error(`admin ${what} failed`, error);
  return { error: `Could not save the ${what}. Please try again.` };
}

/**
 * Top up a chapter's written exam questions (2, 3 and 4 marks) to WRITTEN_POOL_TARGET, written
 * by AI from the chapter's lesson pages (no PDF). New questions are drafts until published.
 */
export async function addChapterExamQuestions(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(form.get("chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const provider = aiProvider();
  if (!provider) return NO_AI;

  const { data: chapter, error } = await supabase
    .from("chapters")
    .select(
      "chapter_number, title, curriculum_versions(board, grade, subject, textbook), sections(id, section_code, title, sequence, lesson_pages(sequence, title, teaching_text, formula, key_point, content_status)), exam_questions(prompt, marks, content_status)",
    )
    .eq("id", chapterId.data)
    .maybeSingle();
  if (error) return failed(error, "exam question");
  if (!chapter) return { error: "That chapter no longer exists." };

  const live = chapter.exam_questions.filter((q) => q.content_status !== "retired");
  const needed = {
    2: Math.max(0, WRITTEN_POOL_TARGET[2] - live.filter((q) => q.marks === 2).length),
    3: Math.max(0, WRITTEN_POOL_TARGET[3] - live.filter((q) => q.marks === 3).length),
    4: Math.max(0, WRITTEN_POOL_TARGET[4] - live.filter((q) => q.marks === 4).length),
  };
  if (needed[2] + needed[3] + needed[4] === 0) return done("This chapter already has enough written questions.");

  const sections = [...chapter.sections]
    .sort((a, b) => a.sequence - b.sequence)
    .map((s, i) => ({
      id: s.id,
      number: i + 1,
      code: s.section_code,
      title: s.title,
      text: [...s.lesson_pages]
        .filter((p) => p.content_status !== "retired")
        .sort((a, b) => a.sequence - b.sequence)
        .map((p) => `### ${p.title}\n${p.teaching_text.slice(0, 1500)}${p.formula ? `\nFormula: ${p.formula}` : ""}${p.key_point ? `\nRemember: ${p.key_point}` : ""}`)
        .join("\n\n"),
    }))
    .filter((s) => s.text.length > 0);
  if (sections.length === 0) return { error: "This chapter has no lesson pages yet. Add them first." };

  const subject = chapter.curriculum_versions;
  let questions;
  try {
    questions = await draftExamQuestions(
      provider,
      {
        board: subject.board,
        grade: subject.grade,
        subject: subject.subject,
        textbook: subject.textbook,
        chapterNumber: chapter.chapter_number,
        chapterTitle: chapter.title,
      },
      sections,
      needed,
      // Rejected questions shouldn't come back either.
      chapter.exam_questions.map((q) => q.prompt),
    );
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI exam questions failed", e);
    return { error: "Writing the questions failed. Please try again." };
  }
  if (questions.length === 0) return { error: "The AI didn't write any usable questions. Please try again." };

  const { error: insertError } = await supabase.from("exam_questions").insert(
    questions.map((q) => ({
      chapter_id: chapterId.data,
      section_id: q.section_index === null ? null : sections[q.section_index].id,
      marks: q.marks,
      prompt: q.prompt,
      model_answer: q.model_answer,
      marking_points: q.marking_points,
      source: "ai_draft" as const,
      content_status: "draft" as const,
    })),
  );
  if (insertError) return failed(insertError, "exam question");
  const by = (m: number) => questions.filter((q) => q.marks === m).length;
  return done(`Wrote ${questions.length} written questions (${by(2)} × 2 marks, ${by(3)} × 3, ${by(4)} × 4). They're drafts: check them, then publish.`);
}

const StatusInput = z.object({ id: z.uuid(), status: z.enum(["draft", "published", "retired"]) });

export async function setExamQuestionStatus(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const input = StatusInput.safeParse({ id: form.get("id"), status: form.get("status") });
  if (!input.success) return { error: "That question no longer exists." };
  const { data, error } = await supabase
    .from("exam_questions")
    .update({ content_status: input.data.status })
    .eq("id", input.data.id)
    .select("id");
  if (error) return failed(error, "exam question");
  if (!data?.length) return NOT_ALLOWED;
  return done();
}

/** Publish every draft written question in one chapter. */
export async function publishChapterExamQuestions(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(form.get("chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const { data, error } = await supabase
    .from("exam_questions")
    .update({ content_status: "published" })
    .eq("chapter_id", chapterId.data)
    .in("content_status", ["draft", "review"])
    .select("id");
  if (error) return failed(error, "exam question");
  return done(`Published ${data?.length ?? 0} questions.`);
}

const THEORY_NOTE = "Theory-style question (define/explain): Maths tests ask problems to solve.";

/**
 * Maths only: take out (retire) every draft or published written question that asks for theory
 * ("define", "explain", "what is meant by") instead of a problem, with a note saying why. "Write with
 * AI" then tops each chapter back up with problem-solving questions.
 */
export async function retireTheoryExamQuestions(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const subjectId = z.uuid().safeParse(form.get("subjectId"));
  if (!subjectId.success) return { error: "That subject no longer exists." };
  const { data: subject, error } = await supabase
    .from("curriculum_versions")
    .select("subject, chapters(exam_questions(id, prompt, content_status))")
    .eq("id", subjectId.data)
    .maybeSingle();
  if (error) return failed(error, "exam question");
  if (!subject) return { error: "That subject no longer exists." };
  if (!isMathsSubject(subject.subject)) return { error: "This only applies to Maths subjects." };
  const ids = subject.chapters
    .flatMap((c) => c.exam_questions)
    .filter((q) => q.content_status !== "retired" && looksLikeTheoryQuestion(q.prompt))
    .map((q) => q.id);
  if (ids.length === 0) return done("No theory-style questions found.");
  const { data, error: updateError } = await supabase
    .from("exam_questions")
    .update({ content_status: "retired", review_note: THEORY_NOTE })
    .in("id", ids)
    .select("id");
  if (updateError) return failed(updateError, "exam question");
  return done(`Took out ${data?.length ?? 0} theory-style questions. Press "Write with AI" to replace them with problems.`);
}

const ExamQuestionUpdate = z.object({
  id: z.uuid(),
  marks: z.coerce.number().int().min(2, "Pick 2, 3 or 4 marks.").max(4, "Pick 2, 3 or 4 marks."),
  prompt: z.string().trim().min(5, "Write the question.").max(1500),
  modelAnswer: z.string().trim().min(5, "Write the model answer.").max(4000),
  markingPoints: z.string().trim().min(1, "Add at least one marking point."),
  sectionId: z.union([z.uuid(), z.literal("")]),
});

export async function updateExamQuestion(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const input = ExamQuestionUpdate.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0]?.message ?? "Check the details." };
  const lines = markingPointsFromLines(input.data.markingPoints);
  const total = lines.reduce((n, p) => n + p.marks, 0);
  if (total !== input.data.marks) {
    return { error: `The marking points add up to ${total}, but the question is worth ${input.data.marks}. Make them match.` };
  }
  const points = fitMarkingPoints(lines, input.data.marks);
  if (!points) return { error: "Check the marking points: one per line, like “1 | Defines work”." };
  const { data, error } = await supabase
    .from("exam_questions")
    .update({
      marks: input.data.marks,
      prompt: input.data.prompt,
      model_answer: input.data.modelAnswer,
      marking_points: points,
      section_id: input.data.sectionId || null,
    })
    .eq("id", input.data.id)
    .select("id");
  if (error) return failed(error, "exam question");
  if (!data?.length) return NOT_ALLOWED;
  return done("Saved.");
}
