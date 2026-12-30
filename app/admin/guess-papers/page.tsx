import { Suspense } from "react";
import { ActionForm } from "@/components/admin/ActionForm";
import { Breadcrumbs, Field, StatusBadge, dangerButton, inputClass, primaryButton, secondaryButton } from "@/components/admin/fields";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { parseGuessPaper } from "@/lib/papers/guess";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { deleteGuessPaper, setGuessPaperStatus, uploadGuessPapers } from "../guess-actions";

export default function GuessPapersPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <GuessPapers />
    </Suspense>
  );
}

async function GuessPapers() {
  if (!(await adminPageSupabase())) return <NoAdminAccess />;
  const admin = createAdminSupabase();
  const { data: papers, error } = admin
    ? await admin.from("guess_papers").select("id, grade, subject, number, title, status, content").order("grade").order("number")
    : { data: null, error: { message: "SUPABASE_SECRET_KEY is missing" } };
  if (error) console.error("guess papers: list failed", error.message);
  const drafts = (papers ?? []).filter((p) => p.status === "draft");

  return (
    <>
      <Breadcrumbs items={[{ href: "/admin", label: "Admin" }, { label: "Guess papers" }]} />
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Guess papers</h1>
        <p className="text-sm text-slate-600">
          Ready-made papers of the most expected board questions. Learners of the class find them on Board-style papers: they sit a paper in
          full, or practise its questions by chapter. To check a draft as a learner sees it, use &quot;View as grade&quot; with unpublished
          subjects included.
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          Guess papers can&apos;t be read yet. The server needs SUPABASE_SECRET_KEY and the database needs migration 0032.
        </p>
      ) : (
        <>
          <section aria-labelledby="add" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
            <h2 id="add" className="text-lg font-semibold">
              Add papers from a file
            </h2>
            <ActionForm action={uploadGuessPapers} className="flex flex-wrap items-end gap-3" pendingMessage="Checking and saving the papers…" resetOnSuccess>
              <Field label="Guess papers file (.json)" className="w-full min-w-0 sm:w-auto">
                <input name="file" type="file" accept=".json,application/json" required className={`${inputClass} w-full`} />
              </Field>
              <button type="submit" className={primaryButton}>
                Upload
              </button>
            </ActionForm>
            <p className="text-sm text-slate-500">
              New papers stay hidden until you publish them. A paper with the same number is replaced and keeps its status.
            </p>
          </section>

          <section aria-labelledby="list" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="list" className="text-xl font-bold">
                Papers
              </h2>
              {drafts.length > 1 && (
                <ActionForm action={setGuessPaperStatus} confirmMessage={`Publish ${drafts.length} papers? Learners will see them at once.`}>
                  {drafts.map((p) => (
                    <input key={p.id} type="hidden" name="id" value={p.id} />
                  ))}
                  <input type="hidden" name="status" value="published" />
                  <button type="submit" className={primaryButton}>
                    Publish all {drafts.length} drafts
                  </button>
                </ActionForm>
              )}
            </div>
            {(papers ?? []).length === 0 ? (
              <p className="text-slate-600">No guess papers yet.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {(papers ?? []).map((p) => {
                  const content = parseGuessPaper(p.content);
                  return (
                    <li key={p.id} className="flex flex-wrap items-center gap-3 p-4">
                      <span className="min-w-48 flex-1">
                        <span className="block font-medium">{p.title}</span>
                        <span className="block text-sm text-slate-500">
                          Class {p.grade} {p.subject === "science" ? "Science" : "Maths"} ·{" "}
                          {content ? `${content.questions.length} questions` : "can't be read: upload it again"}
                        </span>
                      </span>
                      <StatusBadge status={p.status} />
                      <ActionForm action={setGuessPaperStatus}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="status" value={p.status === "published" ? "draft" : "published"} />
                        <button type="submit" className={secondaryButton}>
                          {p.status === "published" ? "Hide" : "Publish"}
                        </button>
                      </ActionForm>
                      <ActionForm action={deleteGuessPaper} confirmMessage={`Delete ${p.title}? Papers learners have already sat are kept.`}>
                        <input type="hidden" name="id" value={p.id} />
                        <button type="submit" className={dangerButton}>
                          Delete
                        </button>
                      </ActionForm>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
