"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { adminSupabase } from "@/lib/admin/auth";
import { draftChapterSummary, type SectionForSummary } from "@/lib/ai/summary";
import { AiProviderError, aiProvider } from "@/lib/ai/provider";
import {
  formulasFromText,
  MAX_PANELS,
  parseSummary,
  sheetToJson,
  SUMMARY_COLORS,
  tableFromText,
  trapsFromText,
  type SummaryColor,
  type SummaryPanel,
} from "@/lib/lesson/summary";
import { ANIMATIONS, parseVisual, type AnimationKey } from "@/lib/lesson/visual";
import type { ActionState } from "./actions";

const NOT_ALLOWED: ActionState = { error: "You need admin access to change the curriculum." };

/**
 * Writes the chapter's summary sheet with AI from its lesson pages (drafts and published, not
 * retired). The sheet is saved as a draft: a sheet learners can already see is replaced only
 * when `replace` is set, and is then hidden again until it is published.
 */
export async function makeChapterSummary(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(form.get("chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const provider = aiProvider();
  if (!provider) return { error: "AI drafting isn't switched on yet. Add GEMINI_API_KEY to the server's environment variables." };

  const { data: chapter, error } = await supabase
    .from("chapters")
    .select(
      "chapter_number, title, curriculum_versions(board, grade, subject, textbook), chapter_summaries(content_status), sections(section_code, title, sequence, lesson_pages(sequence, title, teaching_text, key_point, formula, visual, kind, content_status))",
    )
    .eq("id", chapterId.data)
    .maybeSingle();
  if (error) {
    console.error("summary: chapter read failed", error);
    return { error: "Couldn't read the chapter. Please try again." };
  }
  if (!chapter) return { error: "That chapter no longer exists." };
  const existing = chapter.chapter_summaries;
  if (existing && form.get("replace") !== "yes") {
    return { ok: true, at: Date.now(), saved: 0, message: "This chapter already has a summary sheet." };
  }

  const animations = new Set<AnimationKey>();
  const sections: SectionForSummary[] = [...chapter.sections]
    .sort((a, b) => a.sequence - b.sequence)
    .map((s) => {
      const pages = [...s.lesson_pages]
        .filter((p) => p.content_status !== "retired" && p.kind === "teaching")
        .sort((a, b) => a.sequence - b.sequence);
      for (const p of pages) {
        const anim = parseVisual(p.visual)?.animation;
        if (anim) animations.add(anim);
      }
      return {
        code: s.section_code,
        title: s.title,
        pages: pages.map((p) => ({ title: p.title, text: p.teaching_text, keyPoint: p.key_point, formula: p.formula })),
      };
    })
    .filter((s) => s.pages.length > 0);
  if (sections.length === 0) return { error: "This chapter has no lesson pages yet. Draft the lessons first." };

  const subject = chapter.curriculum_versions;
  let sheet;
  try {
    sheet = await draftChapterSummary(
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
      [...animations],
    );
  } catch (e) {
    if (e instanceof AiProviderError) return { error: e.message };
    console.error("AI chapter summary failed", e);
    return { error: "Writing the summary sheet failed. Please try again." };
  }

  const { error: saveError } = await supabase.from("chapter_summaries").upsert({
    chapter_id: chapterId.data,
    sheet: sheetToJson(sheet) as never,
    source: "ai_draft",
    content_status: "draft",
  });
  if (saveError) {
    console.error("summary: save failed", saveError);
    return { error: "Saving the summary sheet failed. Please try again." };
  }
  revalidatePath("/", "layout");
  return {
    ok: true,
    at: Date.now(),
    saved: 1,
    message: `Wrote a summary sheet with ${sheet.panels.length} panels as a draft. Check it, then publish it.`,
  };
}

function field(form: FormData, name: string): string {
  const v = form.get(name);
  return typeof v === "string" ? v : "";
}

/** Saves the admin's edits. The sheet keeps its status; a published sheet changes for learners at once. */
export async function saveChapterSummary(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(form.get("chapterId"));
  if (!chapterId.success) return { error: "That chapter no longer exists." };
  const { data: row, error } = await supabase
    .from("chapter_summaries")
    .select("sheet")
    .eq("chapter_id", chapterId.data)
    .maybeSingle();
  if (error || !row) return { error: "That summary sheet no longer exists." };
  const before = parseSummary(row.sheet);

  const panels: SummaryPanel[] = [];
  for (let i = 0; i < MAX_PANELS + 1; i++) {
    if (!form.has(`panel.${i}.title`)) continue;
    if (field(form, `panel.${i}.remove`) === "yes") continue;
    const old = before?.panels[Number(field(form, `panel.${i}.from`))] ?? null;
    const colorValue = field(form, `panel.${i}.color`);
    const anim = field(form, `panel.${i}.animation`);
    panels.push({
      title: field(form, `panel.${i}.title`),
      color: (SUMMARY_COLORS as readonly string[]).includes(colorValue) ? (colorValue as SummaryColor) : "slate",
      sectionCode: field(form, `panel.${i}.section`).trim() || null,
      points: field(form, `panel.${i}.points`).split("\n"),
      formula: field(form, `panel.${i}.formula`) || null,
      table: tableFromText(field(form, `panel.${i}.table`)),
      // Diagrams are edited by keeping or removing the AI's one.
      diagram: field(form, `panel.${i}.diagram`) === "keep" ? (old?.diagram ?? null) : null,
      animation: anim in ANIMATIONS ? (anim as AnimationKey) : null,
    });
  }
  const sheet = parseSummary(
    sheetToJson({
      intro: field(form, "intro"),
      panels,
      formulas: formulasFromText(field(form, "formulas")),
      traps: trapsFromText(field(form, "traps")),
    }),
  );
  if (!sheet) return { error: "A sheet needs at least one panel with a title and a point, formula, table or diagram." };
  const { error: saveError } = await supabase
    .from("chapter_summaries")
    .update({ sheet: sheetToJson(sheet) as never })
    .eq("chapter_id", chapterId.data);
  if (saveError) {
    console.error("summary: update failed", saveError);
    return { error: "Saving failed. Please try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now(), message: "Saved." };
}

/** Publish (learners see it once the subject is published too) or take back to draft. */
export async function setChapterSummaryStatus(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(form.get("chapterId"));
  const status = z.enum(["draft", "published"]).safeParse(form.get("status"));
  if (!chapterId.success || !status.success) return { error: "That summary sheet no longer exists." };
  const { data, error } = await supabase
    .from("chapter_summaries")
    .update({ content_status: status.data })
    .eq("chapter_id", chapterId.data)
    .select("chapter_id");
  if (error || !data?.length) return { error: "Couldn't change the summary sheet. Please try again." };
  revalidatePath("/", "layout");
  return {
    ok: true,
    at: Date.now(),
    message: status.data === "published" ? "Published." : "Hidden from learners again (draft).",
  };
}

export async function deleteChapterSummary(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const chapterId = z.uuid().safeParse(form.get("chapterId"));
  if (!chapterId.success) return { error: "That summary sheet no longer exists." };
  const { error } = await supabase.from("chapter_summaries").delete().eq("chapter_id", chapterId.data);
  if (error) return { error: "Couldn't delete the summary sheet. Please try again." };
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now(), message: "Deleted." };
}
