import Link from "next/link";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/ActionForm";
import { Field, StatusBadge, inputClass, primaryButton } from "@/components/admin/fields";
import { countSubjectsByGrade, listSubjectsForGrade } from "@/lib/admin/repository";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { GRADES, Grade } from "@/lib/admin/validation";
import { NcertImport } from "@/components/admin/NcertImport";
import { ncertBooksForGrade } from "@/lib/ncert/catalogue";
import { createSubject } from "./actions";

// "Import from NCERT" downloads one chapter PDF per server action; give each room to finish.
export const maxDuration = 300;

export default function AdminHome({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <Classes searchParams={searchParams} />
    </Suspense>
  );
}

async function Classes({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;

  const raw = (await searchParams).grade;
  const grade = Grade.safeParse(Array.isArray(raw) ? raw[0] : raw).data ?? "9";
  const [counts, subjects] = await Promise.all([countSubjectsByGrade(supabase), listSubjectsForGrade(supabase, grade)]);
  const ncertBooks = ncertBooksForGrade(grade);

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Curriculum admin</h1>
        <p className="text-slate-600">
          Pick a class, then add its subjects and each subject&apos;s chapters. Learners only see subjects and lesson
          pages that are published, and only for their own class.
        </p>
      </div>

      <p>
        <Link href="/admin/guess-papers" className="font-medium text-brand-700 underline">
          Guess papers (most expected questions) →
        </Link>
      </p>

      <nav aria-label="Classes" className="flex flex-wrap gap-2">
        {GRADES.map((g) => (
          <Link
            key={g}
            href={`/admin?grade=${g}`}
            aria-current={g === grade ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${
              g === grade
                ? "border-brand-600 bg-brand-50 text-brand-700"
                : "border-slate-300 bg-white hover:bg-slate-100"
            }`}
          >
            Class {g}
            <span className="ml-2 text-xs text-slate-500">{counts.get(g) ?? 0}</span>
          </Link>
        ))}
      </nav>

      <section aria-labelledby="subjects" className="flex flex-col gap-4">
        <h2 id="subjects" className="text-xl font-bold">
          Class {grade} subjects
        </h2>
        {subjects.length === 0 ? (
          <p className="text-slate-600">No subjects for Class {grade} yet. Add the first one below.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {subjects.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/admin/subjects/${s.id}`}
                  className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-brand-600"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-lg font-semibold">{s.subject}</span>
                    <StatusBadge status={s.status} />
                  </span>
                  <span className="text-sm text-slate-600">
                    {s.board} · {s.textbook}
                    {s.edition ? ` (${s.edition})` : ""} · version {s.version}
                  </span>
                  <span className="text-sm text-slate-500">
                    {s.chapterCount} {s.chapterCount === 1 ? "chapter" : "chapters"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {ncertBooks.length > 0 && (
        <section aria-labelledby="ncert" className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-1">
            <h2 id="ncert" className="text-lg font-semibold">
              Import an NCERT book
            </h2>
            <p className="text-sm text-slate-600">
              Adds the subject as a Draft with every chapter titled, then downloads each chapter&apos;s official PDF from
              ncert.nic.in. Nothing is drafted with AI and learners see nothing until you publish. Running it again only
              fills in what&apos;s missing.
            </p>
          </div>
          {ncertBooks.map((b) => (
            <div key={b.key} className="flex flex-col gap-2 border-t border-slate-100 pt-3">
              <p className="text-sm">
                <span className="font-semibold">{b.subject}</span>
                <span className="text-slate-600">
                  {" "}
                  · {b.textbook} ({b.edition}) · {b.chapters.length} chapters · files {b.code}01.pdf to {b.code}
                  {String(b.chapters.length).padStart(2, "0")}.pdf
                </span>
              </p>
              <NcertImport
                bookKey={b.key}
                buttonLabel={`Import Class ${b.grade} ${b.subject}`}
                chapterTitles={Object.fromEntries(b.chapters.map((c) => [c.number, c.title]))}
                secondary
              />
            </div>
          ))}
        </section>
      )}

      <section aria-labelledby="add-subject" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 id="add-subject" className="text-lg font-semibold">
          Add a subject to Class {grade}
        </h2>
        <ActionForm action={createSubject} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="grade" value={grade} />
          <input type="hidden" name="board" value="CBSE" />
          <Field label="Subject">
            <input name="subject" required maxLength={40} placeholder="Science" className={inputClass} />
          </Field>
          <Field label="Textbook">
            <input name="textbook" required maxLength={80} placeholder="Exploration" className={inputClass} />
          </Field>
          <Field label="Edition (optional)">
            <input name="edition" maxLength={40} placeholder="2026-27" className={inputClass} />
          </Field>
          <button type="submit" className={primaryButton}>
            Add subject
          </button>
        </ActionForm>
        <p className="text-sm text-slate-500">New subjects start as drafts, so learners don&apos;t see them until you publish.</p>
      </section>
    </>
  );
}
