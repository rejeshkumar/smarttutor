"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { adminSupabase } from "@/lib/admin/auth";
import { parseGuessFile } from "@/lib/papers/guess";
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { ActionState } from "./actions";

const NOT_ALLOWED: ActionState = { error: "You need admin access to change the curriculum." };
const NOT_SET_UP: ActionState = { error: "This needs SUPABASE_SECRET_KEY in the server's environment variables." };
const MAX_FILE_BYTES = 3_500_000;

/**
 * Save the guess papers in an uploaded file. New papers are drafts. A paper already there is
 * replaced and keeps its status; papers learners have sat keep their own copy and don't change.
 */
export async function uploadGuessPapers(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (!(await adminSupabase())) return NOT_ALLOWED;
  const admin = createAdminSupabase();
  if (!admin) return NOT_SET_UP;
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose the guess papers file (.json)." };
  if (file.size > MAX_FILE_BYTES) return { error: "That file is too large (3.5 MB at most)." };
  const parsed = parseGuessFile(await file.text());
  if (!parsed.ok) return { error: `Nothing was saved. ${parsed.errors.join(" ")}` };
  const { grade, subject, papers } = parsed.file;
  const updated_at = new Date().toISOString();
  const { error } = await admin
    .from("guess_papers")
    .upsert(papers.map((p) => ({ grade, subject, number: p.number, title: p.title, content: p, updated_at })), { onConflict: "grade,subject,number" });
  if (error) {
    console.error("guess papers: save failed", error);
    return { error: "Saving the papers failed. Please try again." };
  }
  revalidatePath("/", "layout");
  return {
    ok: true,
    at: Date.now(),
    message: `Saved ${papers.length} ${papers.length === 1 ? "paper" : "papers"} for Class ${grade} Science. New ones are drafts: check them, then publish.`,
  };
}

/** Publish papers to learners, or hide them again. Papers already being sat are not affected. */
export async function setGuessPaperStatus(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (!(await adminSupabase())) return NOT_ALLOWED;
  const admin = createAdminSupabase();
  if (!admin) return NOT_SET_UP;
  const ids = z.array(z.uuid()).min(1).max(50).safeParse(form.getAll("id"));
  const status = z.enum(["draft", "published"]).safeParse(form.get("status"));
  if (!ids.success || !status.success) return { error: "Those papers no longer exist." };
  const { data, error } = await admin.from("guess_papers").update({ status: status.data }).in("id", ids.data).select("id");
  if (error || !data?.length) return { error: "Couldn't change the papers. Please try again." };
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now(), message: status.data === "published" ? "Published." : "Hidden from learners again (draft)." };
}

export async function deleteGuessPaper(_prev: ActionState, form: FormData): Promise<ActionState> {
  if (!(await adminSupabase())) return NOT_ALLOWED;
  const admin = createAdminSupabase();
  if (!admin) return NOT_SET_UP;
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return { error: "That paper no longer exists." };
  const { error } = await admin.from("guess_papers").delete().eq("id", id.data);
  if (error) return { error: "Couldn't delete the paper. Please try again." };
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now(), message: "Deleted." };
}
