import "server-only";
import { after } from "next/server";
import { writeBoardPaper, type PaperContext } from "@/lib/ai/board-paper";
import { alertOutOfCredit, isOutOfCredit } from "@/lib/ai/credit-alert";
import { aiProvider } from "@/lib/ai/provider";
import { AiProviderError } from "@/lib/ai/types";
import { previewIncludesDrafts } from "@/lib/curriculum/preview";
import { isMathsSubject, isScienceSubject } from "@/lib/exam/subject-style";
import { createAdminSupabase, type AdminSupabase } from "@/lib/supabase/admin";
import type { ServerSupabase } from "@/lib/supabase/server";
import { blueprintFor, chaptersLabel, generalInstructions, planSlots, type PaperLevel, type PaperSize } from "./blueprint";
import { bankChapter } from "./bank";
import { countUsed, paperFromBank } from "./from-bank";
import { BANK_PAPERS_PER_DAY, MATHS_SECTION_NAMES, PAPERS_PER_DAY, paperMarks, type BoardPaper, type PaperKey, type PaperLayout } from "./paper";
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
 * (the learner, a parent or a teacher: Row Level Security decides). The paper comes from the saved
 * question bank when it covers the picked chapters, and is written by AI otherwise. The paper and
 * its answer key are saved with the server secret key.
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

  // Saved questions for every picked chapter: the paper comes from the bank, with no AI request.
  const found = chapters.map((c) => ({ id: c.id, number: c.chapter_number, title: c.title, bank: bankChapter(subject.grade, style, c.title) }));
  const fromBank = found.every((c) => c.bank !== null);
  const provider = fromBank ? null : aiProvider();
  if (!fromBank && !provider) return { ok: false, error: "AI isn't switched on yet. Add GEMINI_API_KEY to the server." };

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const recent = admin
    .from("board_style_papers")
    .select("id", { count: "exact", head: true })
    .eq("student_id", student.id)
    .gte("created_at", since);
  // Free papers from the bank don't use up the day's AI papers.
  const { count } = await (fromBank ? recent : recent.is("paper->bank", null));
  const perDay = fromBank ? BANK_PAPERS_PER_DAY : PAPERS_PER_DAY;
  if ((count ?? 0) >= perDay) {
    return { ok: false, error: `That's ${perDay} new papers in a day. Finish one of them, or make another tomorrow.` };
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
  let written: { paper: BoardPaper; key: PaperKey } | null;
  if (fromBank) {
    const { data: earlier } = await admin
      .from("board_style_papers")
      .select("bank:paper->bank")
      .eq("student_id", student.id)
      .eq("curriculum_version_id", subject.id);
    const sources = found.map((c) => ({
      id: c.id,
      number: c.number,
      group: style === "science" ? scienceChapter(subject.grade, c.title).discipline : style,
      ...c.bank!,
    }));
    written = paperFromBank(slots, sources, countUsed(earlier ?? []), Math.random, level);
    if (!written) return { ok: false, error: `There aren't enough questions for ${total} marks on ${chapters.length === 1 ? "this chapter" : "these chapters"} yet. Add a chapter or pick fewer marks.` };
  } else {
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

    try {
      written = await writeBoardPaper(provider!, ctx, slots);
    } catch (e) {
      if (isOutOfCredit(e)) {
        after(() => alertOutOfCredit(e, "making a board-style paper"));
        return { ok: false, error: "Making papers is taking a short break. Please try again later today." };
      }
      if (e instanceof AiProviderError) return { ok: false, error: e.message };
      console.error("board paper: AI failed", e);
      return { ok: false, error: "Couldn't make the paper. Please try again." };
    }
  }
  const got = paperMarks(written.paper.items);
  if (got !== total) {
    console.error("board paper: marks don't add up", got, total);
    return { ok: false, error: "Couldn't make the full paper. Please try again." };
  }

  const title = `${subject.subject} · ${chaptersLabel(chapters.map((c) => c.chapter_number))} · ${total} marks${level === "basic" ? " (Basic)" : ""}`;
  return savePaper(admin, {
    studentId: student.id,
    setBy: userId,
    subjectId: subject.id,
    chapterIds: chapters.map((c) => c.id),
    title,
    level,
    total,
    minutes,
    paper: { ...written.paper, layout },
    key: written.key,
  });
}

/** Save a new paper with its answer key. The caller has checked who is asking. */
export async function savePaper(
  admin: AdminSupabase,
  p: {
    studentId: string;
    setBy: string;
    subjectId: string;
    chapterIds: string[];
    title: string;
    level: PaperLevel;
    total: number;
    minutes: number;
    paper: BoardPaper;
    key: PaperKey;
  },
): Promise<MakePaperResult> {
  const { data: saved, error } = await admin
    .from("board_style_papers")
    .insert({
      student_id: p.studentId,
      set_by: p.setBy,
      curriculum_version_id: p.subjectId,
      chapter_ids: p.chapterIds,
      title: p.title,
      level: p.level,
      total_marks: p.total,
      duration_minutes: p.minutes,
      paper: p.paper,
    })
    .select("id")
    .single();
  if (error || !saved) {
    console.error("board paper: save failed", error);
    return { ok: false, error: "Couldn't save the paper. Please try again." };
  }
  const { error: keyError } = await admin.from("board_style_paper_keys").insert({ paper_id: saved.id, key: p.key });
  if (keyError) {
    console.error("board paper: save key failed", keyError);
    await admin.from("board_style_papers").delete().eq("id", saved.id);
    return { ok: false, error: "Couldn't save the paper. Please try again." };
  }
  return { ok: true, id: saved.id };
}
