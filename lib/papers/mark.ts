import "server-only";
import { after } from "next/server";
import { alertOutOfCredit, isOutOfCredit } from "@/lib/ai/credit-alert";
import { markWrittenAnswers, type AnswerToMark } from "@/lib/ai/exam";
import { aiProvider } from "@/lib/ai/provider";
import { AiProviderError } from "@/lib/ai/types";
import { PAID_NOTE, featureRule, mayUse, studentOnPaidPlan } from "@/lib/billing/access";
import { blankMark, isBlankAnswer, parseMarking, type Marking } from "@/lib/exam/paper";
import { downloadPhotos, parseAnswerPhotos } from "@/lib/exam/photos";
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { ServerSupabase } from "@/lib/supabase/server";
import { answeredOr, isWrittenKey, itemLabel, markedAtHome, parseKey, parsePaper, settleHomeMarks } from "./paper";
import { plainText } from "./rich-text";

export type MarkResult = { ok: true } | { ok: false; error: string };

/**
 * Mark a handed-in board-style paper's written answers with AI, the CBSE way, and save the marks
 * with the server secret key. The caller must be able to read the paper (RLS). Each written answer
 * is marked against the scheme of the question the learner chose (the OR question when picked).
 */
export async function markBoardPaper(supabase: ServerSupabase, paperId: string): Promise<MarkResult> {
  const { data: visible } = await supabase.from("board_style_papers").select("id").eq("id", paperId).maybeSingle();
  if (!visible) return { ok: false, error: "That paper wasn't found." };

  const admin = createAdminSupabase();
  if (!admin) return { ok: false, error: "Marking isn't set up on this server yet (SUPABASE_SECRET_KEY is missing)." };

  const [{ data: row, error }, { data: keyRow }] = await Promise.all([
    admin
      .from("board_style_papers")
      .select("id, student_id, title, paper, answers, answer_photos, submitted_at, marked_at, mcq_score, curriculum_versions(board, grade, subject, textbook)")
      .eq("id", paperId)
      .maybeSingle(),
    admin.from("board_style_paper_keys").select("key").eq("paper_id", paperId).maybeSingle(),
  ]);
  if (error || !row || !keyRow) {
    console.error("board paper marking: read failed", error);
    return { ok: false, error: "Couldn't read the paper. Please try again." };
  }
  if (!row.submitted_at) return { ok: false, error: "Hand in the paper first." };
  if (row.marked_at) return { ok: true };

  // Same paid switch as chapter tests (/admin/plans): free families get a few marked papers.
  const rule = await featureRule(admin, "chapter_tests");
  if (rule.mode === "paid" && !(await studentOnPaidPlan(admin, row.student_id))) {
    const [{ count: tests }, { count: papers }] = await Promise.all([
      admin.from("exam_attempts").select("id", { count: "exact", head: true }).eq("student_id", row.student_id).not("marked_at", "is", null),
      admin.from("board_style_papers").select("id", { count: "exact", head: true }).eq("student_id", row.student_id).not("marked_at", "is", null),
    ]);
    if (!mayUse(rule, false, (tests ?? 0) + (papers ?? 0))) return { ok: false, error: `Marking written answers: ${PAID_NOTE}` };
  }

  const paper = parsePaper(row.paper);
  const key = parseKey(keyRow.key);
  const answers = (row.answers ?? {}) as Record<string, unknown>;
  const photos = parseAnswerPhotos(row.answer_photos);
  const cases = new Map(paper.cases.map((c) => [c.number, c]));
  const marking: Marking = {};
  const toMark: AnswerToMark[] = [];
  for (const item of paper.items.filter((i) => i.kind === "written")) {
    const k = key[item.id];
    if (!isWrittenKey(k)) continue;
    const useOr = answeredOr(answers, item.id) && k.or !== null && item.or_prompt !== null;
    const scheme = useOr ? k.or!.marking_points : k.marking_points;
    const typed = isBlankAnswer(answers[item.id]) ? "" : String(answers[item.id]);
    const paths = photos[item.id] ?? [];
    if (!typed && paths.length === 0) {
      marking[item.id] = blankMark(scheme);
      continue;
    }
    const images = paths.length > 0 ? await downloadPhotos(admin, paths) : [];
    if (!typed && images.length === 0) return { ok: false, error: "Couldn't open the photos of your answers. Please try again." };
    const c = item.part ? cases.get(item.number) : undefined;
    const prompt = `${itemLabel(item)}${useOr ? " (the OR question)" : ""}: ${useOr ? item.or_prompt : item.prompt}`;
    toMark.push({
      id: item.id,
      marks: item.marks,
      prompt: plainText(c ? `Case study "${c.title}": ${c.stem}\n${prompt}` : prompt),
      modelAnswer: useOr ? k.or!.model_answer : k.model_answer,
      scheme,
      answer: typed,
      photos: images,
    });
  }

  if (toMark.length > 0) {
    const provider = aiProvider();
    if (!provider) return { ok: false, error: "AI marking isn't switched on yet. Add GEMINI_API_KEY to the server." };
    const subject = row.curriculum_versions;
    try {
      // Long papers go in batches marked at the same time, so each request stays small enough to
      // mark carefully and a full paper is marked in about the time of one batch.
      const context = {
        board: subject.board,
        grade: subject.grade,
        subject: subject.subject,
        textbook: subject.textbook,
        chapterNumber: 0,
        chapterTitle: row.title,
        paperName: row.title,
      };
      const batches: AnswerToMark[][] = [];
      for (let i = 0; i < toMark.length; i += 8) batches.push(toMark.slice(i, i + 8));
      const results = await Promise.all(batches.map((batch) => markWrittenAnswers(provider, context, batch)));
      for (const marks of results) for (const [id, m] of marks) marking[id] = m;
    } catch (e) {
      if (isOutOfCredit(e)) {
        after(() => alertOutOfCredit(e, "handing in a board-style paper"));
        return { ok: false, error: "Marking is taking a short break. Your answers are saved: come back later today and press \"Mark my answers\"." };
      }
      if (e instanceof AiProviderError) return { ok: false, error: e.message };
      console.error("board paper marking: AI failed", e);
      return { ok: false, error: "Marking failed. Please try again." };
    }
  }

  const written = Object.values(marking).reduce((n, m) => n + m.awarded, 0);
  const { error: saveError } = await admin
    .from("board_style_papers")
    .update({ marking, written_score: written, score: (row.mcq_score ?? 0) + written, marked_at: new Date().toISOString() })
    .eq("id", paperId)
    .is("marked_at", null);
  if (saveError) {
    console.error("board paper marking: save failed", saveError);
    return { ok: false, error: "Couldn't save the marks. Please try again." };
  }
  return { ok: true };
}

/**
 * Save marks given at home with the marking steps, by anyone who may read the paper (the learner,
 * a parent or a teacher). They can be changed later; marks the AI gave can't be replaced this way.
 */
export async function markPaperAtHome(supabase: ServerSupabase, paperId: string, given: Record<string, number[]>): Promise<MarkResult> {
  const { data: visible } = await supabase.from("board_style_papers").select("id").eq("id", paperId).maybeSingle();
  if (!visible) return { ok: false, error: "That paper wasn't found." };
  const admin = createAdminSupabase();
  if (!admin) return { ok: false, error: "Marking isn't set up on this server yet (SUPABASE_SECRET_KEY is missing)." };

  const [{ data: row }, { data: keyRow }] = await Promise.all([
    admin.from("board_style_papers").select("id, paper, answers, answer_photos, submitted_at, marked_at, marking, mcq_score").eq("id", paperId).maybeSingle(),
    admin.from("board_style_paper_keys").select("key").eq("paper_id", paperId).maybeSingle(),
  ]);
  if (!row || !keyRow) return { ok: false, error: "Couldn't read the paper. Please try again." };
  if (!row.submitted_at) return { ok: false, error: "Hand in the paper first." };
  if (row.marked_at && !markedAtHome(parseMarking(row.marking))) return { ok: false, error: "This paper has already been marked." };

  const marking = settleHomeMarks(parsePaper(row.paper), parseKey(keyRow.key), (row.answers ?? {}) as Record<string, unknown>, parseAnswerPhotos(row.answer_photos), given);
  const written = Object.values(marking).reduce((n, m) => n + m.awarded, 0);
  const update = admin
    .from("board_style_papers")
    .update({ marking, written_score: written, score: (row.mcq_score ?? 0) + written, marked_at: new Date().toISOString() })
    .eq("id", paperId);
  // Only replace what was read above, so marks saved meanwhile (by AI, or on another phone) aren't lost.
  const { data: saved, error } = await (row.marked_at ? update.eq("marked_at", row.marked_at) : update.is("marked_at", null)).select("id");
  if (error) {
    console.error("board paper home marking: save failed", error);
    return { ok: false, error: "Couldn't save the marks. Please try again." };
  }
  if ((saved ?? []).length === 0) return { ok: false, error: "This paper was marked just now somewhere else. Open it again to see the marks." };
  return { ok: true };
}
