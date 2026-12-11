"use server";
import { after } from "next/server";
import { z } from "zod";
import { alertOutOfCredit, isOutOfCredit } from "@/lib/ai/credit-alert";
import { answerPageQuestion } from "@/lib/ai/ask";
import { AiProviderError, aiProvider } from "@/lib/ai/provider";
import { BUDDY_STYLES } from "@/lib/buddy/style";
import { featureRule, mayUse, studentOnPaidPlan } from "@/lib/billing/access";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

/** Questions one learner may ask a day, to keep AI costs predictable. */
const DAILY_QUESTION_LIMIT = 30;

export type AskResult = { ok: true; answer: string; left: number } | { ok: false; error: string };

const Input = z.object({
  studentId: z.uuid(),
  pageId: z.uuid(),
  question: z.string().trim().min(2, "Type a question first.").max(500, "Keep your question under 500 characters."),
  earlier: z
    .array(z.object({ question: z.string().max(500), answer: z.string().max(4000) }))
    .max(10)
    .default([]),
  style: z.enum(BUDDY_STYLES).default("english"),
});

/**
 * A learner asks about the lesson page they are reading. The signed-in user must be allowed to
 * learn as the student (the child, or a parent learning for a child without a login) and be
 * able to read the page; the question and answer are then saved with the server secret key.
 */
export async function askAboutPage(input: z.input<typeof Input>): Promise<AskResult> {
  const parsed = Input.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "That question couldn't be sent." };
  const { studentId, pageId, question, earlier, style } = parsed.data;

  const supabase = await createServerSupabase();
  const [{ data: allowed }, { data: page }] = await Promise.all([
    supabase.rpc("can_write_progress", { p_student_id: studentId }),
    supabase
      .from("lesson_pages")
      .select(
        "id, title, teaching_text, key_point, formula, practical_example, activity, sections(section_code, title, chapters(chapter_number, title, curriculum_versions(board, grade, subject, textbook)))",
      )
      .eq("id", pageId)
      .maybeSingle(),
  ]);
  if (!allowed) return { ok: false, error: "Sign in as the learner to ask questions." };
  const section = page?.sections;
  const chapter = section?.chapters;
  const subject = chapter?.curriculum_versions;
  if (!page || !section || !chapter || !subject) return { ok: false, error: "That page wasn't found." };

  const admin = createAdminSupabase();
  if (!admin) return { ok: false, error: "Asking questions isn't set up on this server yet." };

  const since = new Date();
  since.setHours(since.getHours() - 24);
  const { count } = await admin
    .from("lesson_questions")
    .select("id", { count: "exact", head: true })
    .eq("student_id", studentId)
    .gte("created_at", since.toISOString());
  const used = count ?? 0;

  // Paid-only when the owner switches it on (/admin/plans), with a few free questions a day.
  const rule = await featureRule(admin, "ask");
  if (rule.mode === "paid" && !mayUse(rule, await studentOnPaidPlan(admin, studentId), used)) {
    return {
      ok: false,
      error:
        rule.freeAllowance > 0
          ? `That's your ${rule.freeAllowance} free question${rule.freeAllowance === 1 ? "" : "s"} for today. Asking more is part of the SmartTutor plan: ask a parent to look at the Pricing page.`
          : "Asking the tutor is part of the SmartTutor plan. Ask a parent to look at the Pricing page to switch it on.",
    };
  }
  if (used >= DAILY_QUESTION_LIMIT) {
    return {
      ok: false,
      error: `That's ${DAILY_QUESTION_LIMIT} questions today, the most for one day. Note your question down and ask again tomorrow, or ask your teacher.`,
    };
  }

  const provider = aiProvider();
  if (!provider) return { ok: false, error: "The tutor isn't switched on yet. Please try again later." };

  let reply;
  try {
    reply = await answerPageQuestion(
      provider,
      {
        board: subject.board,
        grade: subject.grade,
        subject: subject.subject,
        textbook: subject.textbook,
        chapterNumber: chapter.chapter_number,
        chapterTitle: chapter.title,
      },
      {
        sectionCode: section.section_code,
        sectionTitle: section.title,
        title: page.title,
        text: [
          page.teaching_text,
          page.key_point && `Remember: ${page.key_point}`,
          page.formula && `Formula: ${page.formula}`,
          page.practical_example && `In real life: ${page.practical_example}`,
          page.activity && `Try this: ${page.activity}`,
        ]
          .filter(Boolean)
          .join("\n\n"),
      },
      question,
      earlier,
      style,
    );
  } catch (e) {
    if (isOutOfCredit(e)) {
      console.error("ask about page: AI out of credit", e.message);
      after(() => alertOutOfCredit(e, "asking a question about a lesson page"));
      return {
        ok: false,
        error: "Tara is taking a short nap, so she can't answer questions just now. We've let SmartTutor know. Please try again later today.",
      };
    }
    if (e instanceof AiProviderError) {
      console.error("ask about page: AI failed", e.message);
      return { ok: false, error: "Tara is busy helping lots of students right now. Please try again in a minute." };
    }
    console.error("ask about page: AI failed", e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }

  const { error: saveError } = await admin.from("lesson_questions").insert({
    student_id: studentId,
    lesson_page_id: pageId,
    question,
    answer: reply.answer,
    on_topic: reply.onTopic,
  });
  if (saveError) console.error("ask about page: save failed", saveError);

  return { ok: true, answer: reply.answer, left: DAILY_QUESTION_LIMIT - used - 1 };
}
