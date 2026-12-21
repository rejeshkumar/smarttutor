import "server-only";
import { after } from "next/server";
import { writeBoardPaper, type PaperContext } from "@/lib/ai/board-paper";
import { alertOutOfCredit, isOutOfCredit } from "@/lib/ai/credit-alert";
import { aiProvider } from "@/lib/ai/provider";
import { AiProviderError } from "@/lib/ai/types";
import { previewIncludesDrafts } from "@/lib/curriculum/preview";
import { isMathsSubject, isScienceSubject } from "@/lib/exam/subject-style";
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { ServerSupabase } from "@/lib/supabase/server";
import { blueprintFor, chaptersLabel, generalInstructions, planSlots, type PaperLevel, type PaperSize } from "./blueprint";
import { MATHS_SECTION_NAMES, PAPERS_PER_DAY, paperMarks, type PaperLayout } from "./paper";
import { DISCIPLINE_NAMES, planScience, scienceChapter, scienceInstructions } from "./science";

export type MakePaperInput = {
  studentId: string;
  subjectId: string;
  chapterIds: string[];
  marks: PaperSize;
  level: PaperLevel;
};
export type MakePaperResult = { ok: true; id: string } | { ok: false; error: string };

/**
 * Make a board-style paper for a learner. The signed-in user must be able to see the learner
 * (the learner, a parent or a teacher: Row Level Security decides). The paper and its answer key
 * are saved with the server secret key.
 */
export async function makeBoardPaper(supabase: ServerSupabase, input: MakePaperInput): Promise<MakePaperResult> {
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { ok: false, error: "Please sign in again." };

  const { data: student } = await supabase.from("students").select("id, grade_level").eq("id", input.studentId).maybeSingle();
  if (!student) return { ok: false, error: "That learner wasn't found." };

  const includeDrafts = await previewIncludesDrafts(supabase);
  const { data: subject } = await supabase
    .from("curriculum_versions")
    .select("id, board, grade, subject, textbook, status")
    .eq("id", input.subjectId)
    .maybeSingle();
  if (!subject || subject.status === "retired" || (subject.status !== "published" && !includeDrafts)) {
    return { ok: false, error: "That subject wasn't found." };
  }
  const style = isMathsSubject(subject.subject) ? "maths" : isScienceSubject(subject.subject) ? "science" : null;
  if (!style) return { ok: false, error: "Board-style papers are for Maths and Science." };
  if (subject.grade !== student.grade_level && !includeDrafts) {
    return { ok: false, error: `That book isn't for Class ${student.grade_level}.` };
  }

  const ids = [...new Set(input.chapterIds)];
  const { data: chapterRows } = await supabase
    .from("chapters")
    .select("id, chapter_number, title, sections(section_code, title, sequence)")
    .eq("curriculum_version_id", subject.id)
    .in("id", ids.length > 0 ? ids : ["00000000-0000-0000-0000-000000000000"]);
  const chapters = (chapterRows ?? []).sort((a, b) => a.chapter_number - b.chapter_number);
  if (chapters.length === 0 || chapters.length !== ids.length) return { ok: false, error: "Pick at least one chapter." };

  const admin = createAdminSupabase();
  if (!admin) return { ok: false, error: "Papers aren't set up on this server yet (SUPABASE_SECRET_KEY is missing)." };
  const provider = aiProvider();
  if (!provider) return { ok: false, error: "AI isn't switched on yet. Add GEMINI_API_KEY to the server." };

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("board_style_papers")
    .select("id", { count: "exact", head: true })
    .eq("student_id", student.id)
    .gte("created_at", since);
  if ((count ?? 0) >= PAPERS_PER_DAY) {
    return { ok: false, error: `That's ${PAPERS_PER_DAY} new papers in a day. Finish one of them, or make another tomorrow.` };
  }

  const level: PaperLevel = style === "maths" && subject.grade === "10" ? input.level : "standard";
  const paperChapters = chapters.map((c) => ({ id: c.id, number: c.chapter_number, title: c.title }));
  let total: PaperSize;
  let minutes: number;
  let slots;
  let layout: PaperLayout;
  if (style === "science") {
    const plan = planScience(input.marks, paperChapters, subject.grade);
    ({ total, minutes, slots } = plan);
    layout = { style, sections: plan.sections.map((s) => ({ id: s.id, name: s.name })), instructions: scienceInstructions(plan) };
  } else {
    const blueprint = blueprintFor(input.marks);
    ({ total, minutes } = blueprint);
    slots = planSlots(blueprint, paperChapters, subject.grade);
    layout = {
      style,
      sections: blueprint.sections.map((s) => ({ id: s.id, name: MATHS_SECTION_NAMES[s.id] })),
      instructions: generalInstructions(blueprint),
    };
  }
  const ctx: PaperContext = {
    board: subject.board,
    grade: subject.grade,
    subject: subject.subject,
    textbook: subject.textbook,
    level,
    style,
    chapters: chapters.map((c) => ({
      id: c.id,
      number: c.chapter_number,
      title: c.title,
      ...(style === "science" ? { discipline: DISCIPLINE_NAMES[scienceChapter(subject.grade, c.title).discipline] } : {}),
      sections: [...(c.sections ?? [])].sort((a, b) => a.sequence - b.sequence).map((s) => `${s.section_code} ${s.title}`),
    })),
  };

  let written;
  try {
    written = await writeBoardPaper(provider, ctx, slots);
  } catch (e) {
    if (isOutOfCredit(e)) {
      after(() => alertOutOfCredit(e, "making a board-style paper"));
      return { ok: false, error: "Making papers is taking a short break. Please try again later today." };
    }
    if (e instanceof AiProviderError) return { ok: false, error: e.message };
    console.error("board paper: AI failed", e);
    return { ok: false, error: "Couldn't make the paper. Please try again." };
  }
  const got = paperMarks(written.paper.items);
  if (got !== total) {
    console.error("board paper: marks don't add up", got, total);
    return { ok: false, error: "Couldn't make the full paper. Please try again." };
  }

  const title = `${subject.subject} · ${chaptersLabel(chapters.map((c) => c.chapter_number))} · ${total} marks${level === "basic" ? " (Basic)" : ""}`;
  const { data: saved, error } = await admin
    .from("board_style_papers")
    .insert({
      student_id: student.id,
      set_by: userId,
      curriculum_version_id: subject.id,
      chapter_ids: chapters.map((c) => c.id),
      title,
      level,
      total_marks: total,
      duration_minutes: minutes,
      paper: { ...written.paper, layout },
    })
    .select("id")
    .single();
  if (error || !saved) {
    console.error("board paper: save failed", error);
    return { ok: false, error: "Couldn't save the paper. Please try again." };
  }
  const { error: keyError } = await admin.from("board_style_paper_keys").insert({ paper_id: saved.id, key: written.key });
  if (keyError) {
    console.error("board paper: save key failed", keyError);
    await admin.from("board_style_papers").delete().eq("id", saved.id);
    return { ok: false, error: "Couldn't save the paper. Please try again." };
  }
  return { ok: true, id: saved.id };
}
