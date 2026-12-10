"use server";
import { revalidatePath } from "next/cache";
import { adminSupabase } from "@/lib/admin/auth";
import { MAX_PDF_BYTES, TEXTBOOK_BUCKET, chapterPdfPath, chapterSlug, uniqueSlug } from "@/lib/admin/validation";
import {
  looksLikePdf,
  ncertBook,
  ncertBookForSubject,
  ncertChapterFileName,
  ncertChapterUrl,
} from "@/lib/ncert/catalogue";

const NOT_ALLOWED = { error: "You need admin access to change the curriculum." };
/** One chapter PDF is 1-20 MB; leave room inside the 300 s function limit. */
const FETCH_TIMEOUT_MS = 120_000;

/** The low-level reason behind a failed fetch (DNS, TLS, reset…), so the admin sees why. */
function fetchFailureReason(e: unknown): string {
  const cause = e instanceof Error ? (e.cause as { code?: string; message?: string } | undefined) : undefined;
  return cause?.code ?? cause?.message ?? (e instanceof Error ? e.message : "unknown error");
}

export type NcertBookResult = { error?: string; subjectId?: string; created?: boolean; chapters?: number[] };
export type NcertPdfResult = { error?: string; ok?: boolean; message?: string };

/**
 * Creates the subject for a catalogue book as a Draft (or reuses it when it already exists) and
 * adds any of its chapters that are missing, titled from the book's contents page. Returns the
 * chapter numbers that still need their PDF.
 */
export async function importNcertBook(key: string): Promise<NcertBookResult> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;
  const book = ncertBook(key);
  if (!book) return { error: "That book isn't in the NCERT list." };

  const { data: existing, error: findError } = await supabase
    .from("curriculum_versions")
    .select("id")
    .eq("board", "CBSE")
    .eq("grade", book.grade)
    .eq("subject", book.subject)
    .eq("textbook", book.textbook)
    .eq("edition", book.edition)
    .limit(1)
    .maybeSingle();
  if (findError) return { error: "Could not check existing subjects. Please try again." };

  let subjectId = existing?.id;
  const created = !subjectId;
  if (!subjectId) {
    const { data, error } = await supabase
      .from("curriculum_versions")
      .insert({
        board: "CBSE",
        grade: book.grade,
        subject: book.subject,
        textbook: book.textbook,
        edition: book.edition,
        version: "1",
        status: "draft",
      })
      .select("id")
      .single();
    if (error) {
      console.error("ncert import: subject insert failed", error);
      return { error: error.code === "42501" ? NOT_ALLOWED.error : "Could not add the subject. Please try again." };
    }
    subjectId = data.id;
  }

  const { data: have } = await supabase
    .from("chapters")
    .select("chapter_number, chapter_source_documents(chapter_id)")
    .eq("curriculum_version_id", subjectId);
  const haveNumbers = new Set((have ?? []).map((c) => c.chapter_number));
  const withPdf = new Set((have ?? []).filter((c) => c.chapter_source_documents !== null).map((c) => c.chapter_number));

  for (const ch of book.chapters) {
    if (haveNumbers.has(ch.number)) continue;
    const base = chapterSlug(book.grade, book.subject, ch.title);
    const { data: clashes } = await supabase.from("chapters").select("slug").like("slug", `${base}%`);
    const { error } = await supabase.from("chapters").insert({
      curriculum_version_id: subjectId,
      chapter_number: ch.number,
      sequence: ch.number,
      title: ch.title,
      slug: uniqueSlug(base, (clashes ?? []).map((r) => r.slug)),
    });
    if (error) {
      console.error("ncert import: chapter insert failed", error);
      return { error: `Could not add chapter ${ch.number}. Please try again.`, subjectId };
    }
  }

  revalidatePath("/", "layout");
  return {
    subjectId,
    created,
    chapters: book.chapters.map((c) => c.number).filter((n) => !withPdf.has(n)),
  };
}

/**
 * Downloads one chapter PDF from ncert.nic.in on the server and saves it as the chapter's
 * textbook PDF in the private bucket. Chapters that already have a PDF are left alone.
 */
export async function importNcertChapterPdf(subjectId: string, chapterNumber: number): Promise<NcertPdfResult> {
  const supabase = await adminSupabase();
  if (!supabase) return NOT_ALLOWED;

  const { data: subject } = await supabase
    .from("curriculum_versions")
    .select("grade, subject, textbook")
    .eq("id", subjectId)
    .maybeSingle();
  if (!subject) return { error: "That subject no longer exists." };
  const book = ncertBookForSubject(subject);
  if (!book || !book.chapters.some((c) => c.number === chapterNumber)) {
    return { error: "This chapter isn't in the NCERT list for this book." };
  }

  const { data: chapter } = await supabase
    .from("chapters")
    .select("id, chapter_source_documents(chapter_id)")
    .eq("curriculum_version_id", subjectId)
    .eq("chapter_number", chapterNumber)
    .maybeSingle();
  if (!chapter) return { error: `Chapter ${chapterNumber} is missing. Add it first.` };
  if (chapter.chapter_source_documents !== null) return { ok: true, message: "Already has a PDF" };

  const fileName = ncertChapterFileName(book, chapterNumber);
  let bytes: Uint8Array;
  try {
    const response = await fetch(ncertChapterUrl(book, chapterNumber), {
      headers: { "User-Agent": "SmartTutor textbook importer", Accept: "application/pdf" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return { error: `NCERT answered ${response.status} for ${fileName}.` };
    const declared = Number(response.headers.get("content-length") ?? 0);
    if (declared > MAX_PDF_BYTES) return { error: `${fileName} is larger than 50 MB.` };
    bytes = new Uint8Array(await response.arrayBuffer());
  } catch (e) {
    const timedOut = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    console.error("ncert import: fetch failed", fileName, e);
    return {
      error: timedOut
        ? `NCERT took too long to send ${fileName}. Try again.`
        : `Could not reach ncert.nic.in for ${fileName} (${fetchFailureReason(e)}).`,
    };
  }
  if (bytes.length > MAX_PDF_BYTES) return { error: `${fileName} is larger than 50 MB.` };
  if (!looksLikePdf(bytes)) return { error: `NCERT didn't send a PDF for ${fileName}.` };

  const path = chapterPdfPath(chapter.id, fileName);
  const { error: uploadError } = await supabase.storage
    .from(TEXTBOOK_BUCKET)
    .upload(path, new Blob([bytes as BlobPart], { type: "application/pdf" }), { contentType: "application/pdf", upsert: false });
  if (uploadError) {
    console.error("ncert import: upload failed", uploadError);
    return { error: `Saving ${fileName} failed: ${uploadError.message}` };
  }

  const { data: claims } = await supabase.auth.getClaims();
  const { error } = await supabase.from("chapter_source_documents").upsert({
    chapter_id: chapter.id,
    storage_path: path,
    file_name: fileName,
    size_bytes: bytes.length,
    uploaded_by: claims?.claims?.sub ?? null,
    uploaded_at: new Date().toISOString(),
  });
  if (error) {
    await supabase.storage.from(TEXTBOOK_BUCKET).remove([path]);
    console.error("ncert import: record failed", error);
    return { error: `Could not record ${fileName}. Please try again.` };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: `Saved ${fileName} (${(bytes.length / 1024 / 1024).toFixed(1)} MB)` };
}
