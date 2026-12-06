import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { ChapterPdfUpload } from "@/components/admin/ChapterPdfUpload";
import { MoveButtons } from "@/components/admin/MoveButtons";
import {
  Breadcrumbs,
  Field,
  StatusBadge,
  dangerButton,
  inputClass,
  primaryButton,
  secondaryButton,
} from "@/components/admin/fields";
import { getChapterForAdmin, textbookPdfUrl } from "@/lib/admin/repository";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import {
  createSection,
  deleteChapter,
  deleteSection,
  moveLessonPage,
  moveSection,
  updateChapter,
  updateSection,
} from "../../actions";

export default function ChapterPage({ params }: PageProps<"/admin/chapters/[id]">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <Chapter params={params} />
    </Suspense>
  );
}

async function Chapter({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const chapter = await getChapterForAdmin(supabase, id.data);
  if (!chapter) notFound();
  const subject = chapter.curriculum_versions;
  const nextCode = `${chapter.chapter_number}.${chapter.sections.length + 1}`;
  const pdf = chapter.chapter_source_documents;
  const pdfUrl = pdf ? await textbookPdfUrl(supabase, pdf.storage_path) : null;

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { label: `Chapter ${chapter.chapter_number}` },
        ]}
      />
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">
          Chapter {chapter.chapter_number}: {chapter.title}
        </h1>
        <p className="text-sm text-slate-500">
          Learners open it at{" "}
          <Link href={`/learn/${chapter.slug}`} className="underline">
            /learn/{chapter.slug}
          </Link>
          {subject.status !== "published" && " once the subject is published"}.
        </p>
      </div>

      <ActionForm
        action={updateChapter}
        successMessage="Saved."
        className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-5"
      >
        <input type="hidden" name="id" value={chapter.id} />
        <Field label="Chapter number">
          <input
            name="chapterNumber"
            type="number"
            min={1}
            max={99}
            required
            defaultValue={chapter.chapter_number}
            className={`${inputClass} w-28`}
          />
        </Field>
        <Field label="Chapter title" className="min-w-64 flex-1">
          <input name="title" required maxLength={120} defaultValue={chapter.title} className={inputClass} />
        </Field>
        <button type="submit" className={primaryButton}>
          Save chapter
        </button>
      </ActionForm>

      <section aria-labelledby="textbook" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 id="textbook" className="text-lg font-semibold">
          Textbook PDF
        </h2>
        <ChapterPdfUpload
          chapterId={chapter.id}
          current={
            pdf
              ? { fileName: pdf.file_name, sizeBytes: pdf.size_bytes, uploadedAt: pdf.uploaded_at, url: pdfUrl }
              : null
          }
        />
      </section>

      <section aria-labelledby="sections" className="flex flex-col gap-4">
        <h2 id="sections" className="text-xl font-bold">
          Sections and lesson pages
        </h2>
        {chapter.sections.length === 0 && (
          <p className="text-slate-600">No sections yet. Add the first one below, then add lesson pages to it.</p>
        )}
        <ol className="flex flex-col gap-4">
          {chapter.sections.map((s, si) => (
            <li
              key={s.id}
              id={`section-${s.id}`}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <ActionForm action={updateSection} successMessage="Saved." className="flex flex-1 flex-wrap items-end gap-3">
                  <input type="hidden" name="id" value={s.id} />
                  <Field label="Section">
                    <input name="code" required maxLength={12} defaultValue={s.section_code} className={`${inputClass} w-20`} />
                  </Field>
                  <Field label="Title" className="min-w-56 flex-1">
                    <input name="title" required maxLength={120} defaultValue={s.title} className={inputClass} />
                  </Field>
                  <Field label="Book pages">
                    <span className="flex items-center gap-1">
                      <input
                        name="pageStart"
                        type="number"
                        min={1}
                        defaultValue={s.source_page_start ?? ""}
                        aria-label="First book page"
                        className={`${inputClass} w-20`}
                      />
                      <span aria-hidden>to</span>
                      <input
                        name="pageEnd"
                        type="number"
                        min={1}
                        defaultValue={s.source_page_end ?? ""}
                        aria-label="Last book page"
                        className={`${inputClass} w-20`}
                      />
                    </span>
                  </Field>
                  <button type="submit" className={secondaryButton}>
                    Save
                  </button>
                </ActionForm>
                <div className="flex items-center gap-2">
                  <MoveButtons
                    id={s.id}
                    action={moveSection}
                    isFirst={si === 0}
                    isLast={si === chapter.sections.length - 1}
                    label={`section ${s.section_code}`}
                  />
                  <ActionForm
                    action={deleteSection}
                    confirmMessage={`Delete section ${s.section_code} and its ${s.lesson_pages.length} lesson pages?`}
                  >
                    <input type="hidden" name="id" value={s.id} />
                    <button type="submit" className={dangerButton}>
                      Delete
                    </button>
                  </ActionForm>
                </div>
              </div>

              {s.lesson_pages.length > 0 && (
                <ol className="flex flex-col divide-y divide-slate-100 rounded-lg border border-slate-100">
                  {s.lesson_pages.map((p, pi) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <Link href={`/admin/pages/${p.id}`} className="flex-1 hover:underline">
                        <span className="mr-2 text-sm text-slate-500">{pi + 1}.</span>
                        {p.title}
                      </Link>
                      <StatusBadge status={p.content_status} />
                      <MoveButtons
                        id={p.id}
                        action={moveLessonPage}
                        isFirst={pi === 0}
                        isLast={pi === s.lesson_pages.length - 1}
                        label={p.title}
                      />
                    </li>
                  ))}
                </ol>
              )}
              <div>
                <Link href={`/admin/sections/${s.id}/new-page`} className={secondaryButton}>
                  + Add lesson page
                </Link>
              </div>
            </li>
          ))}
        </ol>

        <ActionForm
          action={createSection}
          resetOnSuccess
          className="flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-5"
        >
          <input type="hidden" name="chapterId" value={chapter.id} />
          <Field label="Section">
            <input name="code" required maxLength={12} defaultValue={nextCode} className={`${inputClass} w-20`} />
          </Field>
          <Field label="Title" className="min-w-56 flex-1">
            <input name="title" required maxLength={120} placeholder="Work Done by a Constant Force" className={inputClass} />
          </Field>
          <Field label="Book pages (optional)">
            <span className="flex items-center gap-1">
              <input name="pageStart" type="number" min={1} aria-label="First book page" className={`${inputClass} w-20`} />
              <span aria-hidden>to</span>
              <input name="pageEnd" type="number" min={1} aria-label="Last book page" className={`${inputClass} w-20`} />
            </span>
          </Field>
          <button type="submit" className={primaryButton}>
            Add section
          </button>
        </ActionForm>
      </section>

      <section aria-labelledby="danger" className="flex flex-col gap-3 rounded-xl border border-red-200 bg-white p-5">
        <h2 id="danger" className="text-lg font-semibold text-red-800">
          Delete chapter
        </h2>
        <p className="text-sm text-slate-600">
          Deletes the chapter with its sections and lesson pages. Blocked once learners have progress in it.
        </p>
        <ActionForm
          action={deleteChapter}
          confirmMessage={`Delete Chapter ${chapter.chapter_number} and everything in it? This can't be undone.`}
        >
          <input type="hidden" name="id" value={chapter.id} />
          <input type="hidden" name="subjectId" value={subject.id} />
          <button type="submit" className={dangerButton}>
            Delete chapter
          </button>
        </ActionForm>
      </section>
    </>
  );
}
