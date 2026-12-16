import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { BulkChapterTools } from "@/components/admin/BulkChapterTools";
import { NcertImport } from "@/components/admin/NcertImport";
import {
  Breadcrumbs,
  Field,
  StatusBadge,
  StatusSelect,
  dangerButton,
  inputClass,
  primaryButton,
} from "@/components/admin/fields";
import { getSubject } from "@/lib/admin/repository";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { aiProvider } from "@/lib/ai/provider";
import { ncertBookForSubject } from "@/lib/ncert/catalogue";
import { createChapter, deleteSubject, updateSubject } from "../../actions";

// "Draft all chapters" runs one server action per chapter; each can take a few minutes.
export const maxDuration = 300;

export default function SubjectPage({ params }: PageProps<"/admin/subjects/[id]">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <Subject params={params} />
    </Suspense>
  );
}

async function Subject({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const subject = await getSubject(supabase, id.data);
  if (!subject) notFound();
  const nextNumber = Math.max(0, ...subject.chapters.map((c) => c.chapter_number)) + 1;
  const ai = aiProvider();
  const ncert = ncertBookForSubject(subject);
  const ncertMissing = ncert
    ? ncert.chapters.filter((n) => !subject.chapters.some((c) => c.chapter_number === n.number && c.hasPdf)).length
    : 0;

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { label: subject.subject },
        ]}
      />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">
          Class {subject.grade} · {subject.subject}
        </h1>
        <StatusBadge status={subject.status} />
      </div>

      <section aria-labelledby="chapters" className="flex flex-col gap-4">
        <h2 id="chapters" className="text-xl font-bold">
          Chapters
        </h2>
        <p className="text-sm text-slate-600">
          Open a chapter to upload its textbook PDF and add its sections and lesson pages.
        </p>
        {subject.chapters.length === 0 ? (
          <p className="text-slate-600">No chapters yet. Add the first one below.</p>
        ) : (
          <ol className="flex flex-col divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {subject.chapters.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/chapters/${c.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50">
                  <span>
                    <span className="mr-3 text-sm font-semibold text-brand-700">Chapter {c.chapter_number}</span>
                    <span className="font-medium">{c.title}</span>
                  </span>
                  <span className="flex items-center gap-3 text-sm text-slate-500">
                    <span className={c.hasPdf ? "text-green-700" : ""}>{c.hasPdf ? "PDF uploaded" : "No PDF"}</span>
                    {c.aiDrafted && <span className="text-violet-700">AI drafted</span>}
                    <span>
                      {c.sectionCount} {c.sectionCount === 1 ? "section" : "sections"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
        <ActionForm action={createChapter} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <input type="hidden" name="curriculumVersionId" value={subject.id} />
          <Field label="Chapter number">
            <input
              name="chapterNumber"
              type="number"
              min={1}
              max={99}
              required
              defaultValue={nextNumber}
              className={`${inputClass} w-28`}
            />
          </Field>
          <Field label="Chapter title" className="min-w-64 flex-1">
            <input name="title" required maxLength={120} placeholder="Work, Energy, and Simple Machines" className={inputClass} />
          </Field>
          <button type="submit" className={primaryButton}>
            Add chapter
          </button>
        </ActionForm>
      </section>

      <p>
        <Link href={`/admin/subjects/${subject.id}/questions`} className="font-medium text-brand-700 underline">
          Review quiz questions →
        </Link>
        <span className="mx-3 text-slate-300" aria-hidden>
          |
        </span>
        <Link href={`/admin/subjects/${subject.id}/exam-questions`} className="font-medium text-brand-700 underline">
          Chapter test questions →
        </Link>
        <span className="mx-3 text-slate-300" aria-hidden>
          |
        </span>
        <Link href={`/admin/subjects/${subject.id}/board-papers`} className="font-medium text-brand-700 underline">
          Past board exam papers →
        </Link>
      </p>
      {ncert && ncertMissing > 0 && (
        <section aria-labelledby="ncert" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <h2 id="ncert" className="text-lg font-semibold">
            Get PDFs from NCERT
          </h2>
          <p className="text-sm text-slate-600">
            {ncertMissing} {ncertMissing === 1 ? "chapter has" : "chapters have"} no PDF yet. This downloads the official
            files ({ncert.code}01.pdf onwards) from ncert.nic.in and adds any missing chapters.
          </p>
          <NcertImport
            bookKey={ncert.key}
            buttonLabel="Download missing PDFs"
            chapterTitles={Object.fromEntries(ncert.chapters.map((c) => [c.number, c.title]))}
          />
        </section>
      )}
      <BulkChapterTools
        subjectId={subject.id}
        subjectName={subject.subject}
        aiLabel={ai?.label ?? null}
        chapters={subject.chapters.map((c) => ({
          id: c.id,
          number: c.chapter_number,
          title: c.title,
          hasPdf: c.hasPdf,
          aiDrafted: c.aiDrafted,
          pagesWithoutVisual: c.pagesWithoutVisual,
          hasSections: c.sectionCount > 0,
          hasSummary: c.summaryStatus !== null,
        }))}
      />

      <section aria-labelledby="settings" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 id="settings" className="text-lg font-semibold">
          Subject settings
        </h2>
        <ActionForm action={updateSubject} successMessage="Saved." className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="id" value={subject.id} />
          <Field label="Subject">
            <input name="subject" required maxLength={40} defaultValue={subject.subject} className={inputClass} />
          </Field>
          <Field label="Textbook">
            <input name="textbook" required maxLength={80} defaultValue={subject.textbook} className={inputClass} />
          </Field>
          <Field label="Edition">
            <input name="edition" maxLength={40} defaultValue={subject.edition ?? ""} className={inputClass} />
          </Field>
          <Field label="Version">
            <input name="version" required maxLength={40} defaultValue={subject.version} className={`${inputClass} w-40`} />
          </Field>
          <Field label="Visibility">
            <StatusSelect defaultValue={subject.status} />
          </Field>
          <button type="submit" className={primaryButton}>
            Save
          </button>
        </ActionForm>
        <p className="text-sm text-slate-500">
          Publishing the subject shows its chapters to Class {subject.grade} learners. Each lesson page also needs to be
          published before learners see it.
        </p>
      </section>

      <section aria-labelledby="danger" className="flex flex-col gap-3 rounded-xl border border-red-200 bg-white p-5">
        <h2 id="danger" className="text-lg font-semibold text-red-800">
          Delete subject
        </h2>
        <p className="text-sm text-slate-600">
          Deletes the subject with all its chapters, sections and lesson pages. This is blocked once learners have
          progress in it; retire it instead.
        </p>
        <ActionForm
          action={deleteSubject}
          confirmMessage={`Delete ${subject.subject} for Class ${subject.grade} and all its chapters? This can't be undone.`}
        >
          <input type="hidden" name="id" value={subject.id} />
          <input type="hidden" name="grade" value={subject.grade} />
          <button type="submit" className={dangerButton}>
            Delete subject
          </button>
        </ActionForm>
      </section>
    </>
  );
}
