"use server";
import { z } from "zod";
import { parseCards, parseResult, type CardResult, type RevisionCard } from "@/lib/revision/cards";
import { loadMotivation } from "@/lib/motivation/load";
import type { Motivation } from "@/lib/motivation/summary";
import { createServerSupabase } from "@/lib/supabase/server";

const Id = z.uuid();

/** More cards for the feed, leaving out the ones it already holds. */
export async function moreCards(
  studentId: string,
  chapterId: string | null,
  skip: string[],
): Promise<{ ok: true; cards: RevisionCard[] } | { ok: false; error: string }> {
  const input = z
    .object({ id: Id, chapter: Id.nullable(), skip: z.array(z.string().max(200)).max(500) })
    .safeParse({ id: studentId, chapter: chapterId, skip });
  if (!input.success) return { ok: false, error: "Couldn't load more cards." };
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("next_revision_cards", {
    p_student_id: input.data.id,
    p_chapter_id: input.data.chapter ?? undefined,
    p_limit: 10,
    p_skip: input.data.skip,
  });
  if (error) return { ok: false, error: "Couldn't load more cards. Check your connection." };
  return { ok: true, cards: parseCards(data) };
}

const Answer = z.object({
  id: Id,
  key: z.string().min(3).max(200),
  kind: z.enum(["question", "flash", "word"]),
  option: z.number().int().min(0).max(9).nullable(),
  knew: z.boolean().nullable(),
});

/** Answers one card. Returns the result, and the learner's XP and level when this crossed a level. */
export async function answerCard(
  studentId: string,
  key: string,
  kind: RevisionCard["kind"],
  option: number | null,
  knew: boolean | null,
): Promise<{ ok: true; result: CardResult; motivation: Motivation | null } | { ok: false; error: string }> {
  const input = Answer.safeParse({ id: studentId, key, kind, option, knew });
  if (!input.success) return { ok: false, error: "That answer wasn't understood." };
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("answer_revision_card", {
    p_student_id: input.data.id,
    p_card_key: input.data.key,
    p_kind: input.data.kind,
    p_option: input.data.option ?? undefined,
    p_knew: input.data.knew ?? undefined,
  });
  const result = parseResult(data);
  if (error || !result) return { ok: false, error: "Couldn't save that one. Try again." };
  // Every fifth card, check for a level-up or a new badge to celebrate.
  const motivation = result.today && result.today.cards % 5 === 0 ? await loadMotivation(supabase, input.data.id) : null;
  return { ok: true, result, motivation };
}
