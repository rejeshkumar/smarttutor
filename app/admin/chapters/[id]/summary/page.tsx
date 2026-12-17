import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import {
  AiBadge,
  Breadcrumbs,
  Field,
  StatusBadge,
  dangerButton,
  inputClass,
  primaryButton,
  secondaryButton,
} from "@/components/admin/fields";
import { SummarySheet } from "@/components/lesson/SummarySheet";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { aiProvider } from "@/lib/ai/provider";
import {
  formulasToText,
  MAX_PANELS,
  parseSummary,
  SUMMARY_COLORS,
  tableToText,
  trapsToText,
  type SummaryPanel,
} from "@/lib/lesson/summary";
import { ANIMATION_KEYS } from "@/lib/lesson/visual";
import {
  deleteChapterSummary,
  makeChapterSummary,
  saveChapterSummary,
  setChapterSummaryStatus,
} from "../../../summary-actions";

// Writing the sheet again with AI runs in this page's server action.
export const maxDuration = 300;

export default function SummaryAdminPage({ params }: PageProps<"/admin/chapters/[id]/summary">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <SummaryAdmin params={params} />
    </Suspense>
  );
}

async function SummaryAdmin({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const { data: chapter } = await supabase
    .from("chapters")
    .select("id, chapter_number, title, slug, curriculum_versions(id, grade, subject, status), sections(section_code, sequence), chapter_summaries(sheet, content_status, source, updated_at)")
    .eq("id", id.data)
    .maybeSingle();
  if (!chapter) notFound();
  const subject = chapter.curriculum_versions;
  const row = chapter.chapter_summaries;
  const sheet = row ? parseSummary(row.sheet) : null;
  const codes = [...chapter.sections].sort((a, b) => a.sequence - b.sequence).map((s) => s.section_code);
  const ai = aiProvider();
  const published = row?.content_status === "published";

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { href: `/admin/chapters/${chapter.id}`, label: `Chapter ${chapter.chapter_number}` },
          { label: "Summary sheet" },
        ]}
      />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">Summary sheet: {chapter.title}</h1>
        {row && <StatusBadge status={row.content_status} />}
        {row?.source === "ai_draft" && <AiBadge />}
      </div>

      {!row || !sheet ? (
        <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-slate-600">This chapter has no summary sheet yet.</p>
          {ai && (
            <ActionForm action={makeChapterSummary} pendingMessage="Writing the summary sheet. This usually takes under a minute." className="flex flex-wrap gap-3">
              <input type="hidden" name="chapterId" value={chapter.id} />
              <input type="hidden" name="replace" value="yes" />
              <button type="submit" className={primaryButton}>
                Make summary sheet with AI
              </button>
            </ActionForm>
          )}
        </section>
      ) : (
        <>
          <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <ActionForm
                action={setChapterSummaryStatus}
                confirmMessage={published ? undefined : "Publish this summary sheet? Check every panel against the lessons first."}
                className="flex flex-wrap items-center gap-3"
              >
                <input type="hidden" name="chapterId" value={chapter.id} />
                <input type="hidden" name="status" value={published ? "draft" : "published"} />
                <button type="submit" className={published ? secondaryButton : primaryButton}>
                  {published ? "Hide from learners (back to draft)" : "Publish the sheet"}
                </button>
              </ActionForm>
              <Link href={`/learn/${chapter.slug}/summary`} className="text-sm font-medium text-brand-700 underline">
                Open it as a learner sees it
              </Link>
            </div>
            <p className="text-sm text-slate-500">
              {published
                ? "Learners can see this sheet" + (subject.status === "published" ? "." : " once the subject is published.") + " Edits below show to them at once."
                : "A draft: only admins see it. Learners see it once you publish it" + (subject.status === "published" ? "." : " and the subject is published.")}
            </p>
          </section>

          <section aria-labelledby="preview" className="flex flex-col gap-3">
            <h2 id="preview" className="text-xl font-bold">
              Preview
            </h2>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <SummarySheet sheet={sheet} chapterSlug={chapter.slug} sectionCodes={codes} />
            </div>
          </section>

          <section aria-labelledby="edit" className="flex flex-col gap-3">
            <h2 id="edit" className="text-xl font-bold">
              Edit
            </h2>
            <p className="text-sm text-slate-600">
              One point per line; put the words to remember in <code>**double stars**</code>. Tables: first line is the
              column names, then one row per line, cells split by <code>|</code>.
            </p>
            <ActionForm action={saveChapterSummary} successMessage="Saved." className="flex flex-col gap-4">
              <input type="hidden" name="chapterId" value={chapter.id} />
              <Field label="One-line introduction">
                <input name="intro" maxLength={300} defaultValue={sheet.intro} className={inputClass} />
              </Field>
              {sheet.panels.map((p, i) => (
                <PanelFields key={i} index={i} from={i} panel={p} codes={codes} />
              ))}
              {sheet.panels.length < MAX_PANELS && (
                <details className="rounded-xl border border-dashed border-slate-300 bg-white p-4">
                  <summary className="cursor-pointer text-sm font-semibold text-brand-700">+ Add a panel</summary>
                  <p className="mt-2 text-xs text-slate-500">Leave the title empty to add nothing.</p>
                  <PanelFields index={sheet.panels.length} from={-1} panel={null} codes={codes} />
                </details>
              )}
              <Field label="Formula card (one per line: formula | what it's for)">
                <textarea name="formulas" rows={4} defaultValue={formulasToText(sheet.formulas)} className={inputClass} />
              </Field>
              <Field label="Exam traps (up to 3 lines, start with Trap: or Asked:)">
                <textarea name="traps" rows={3} defaultValue={trapsToText(sheet.traps)} className={inputClass} />
              </Field>
              <div>
                <button type="submit" className={primaryButton}>
                  Save the sheet
                </button>
              </div>
            </ActionForm>
          </section>

          <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold">Start again</h2>
            <div className="flex flex-wrap items-center gap-3">
              {ai && (
                <ActionForm
                  action={makeChapterSummary}
                  confirmMessage="Write a new sheet with AI? It replaces this one, including your edits, and goes back to draft."
                  pendingMessage="Writing a new summary sheet. This usually takes under a minute."
                  className="flex flex-wrap items-center gap-3"
                >
                  <input type="hidden" name="chapterId" value={chapter.id} />
                  <input type="hidden" name="replace" value="yes" />
                  <button type="submit" className={secondaryButton}>
                    Write it again with AI
                  </button>
                </ActionForm>
              )}
              <ActionForm action={deleteChapterSummary} confirmMessage="Delete this summary sheet?">
                <input type="hidden" name="chapterId" value={chapter.id} />
                <button type="submit" className={dangerButton}>
                  Delete the sheet
                </button>
              </ActionForm>
            </div>
          </section>
        </>
      )}
    </>
  );
}

function PanelFields({ index, from, panel, codes }: { index: number; from: number; panel: SummaryPanel | null; codes: string[] }) {
  const n = `panel.${index}`;
  return (
    <fieldset className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <legend className="px-1 text-sm font-semibold text-slate-700">Panel {index + 1}</legend>
      <input type="hidden" name={`${n}.from`} value={from} />
      <div className="flex flex-wrap gap-3">
        <Field label="Title" className="min-w-56 flex-1">
          <input name={`${n}.title`} maxLength={80} defaultValue={panel?.title ?? ""} className={inputClass} />
        </Field>
        <Field label="Colour">
          <select name={`${n}.color`} defaultValue={panel?.color ?? "slate"} className={inputClass}>
            {SUMMARY_COLORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Section">
          <select name={`${n}.section`} defaultValue={panel?.sectionCode ?? ""} className={inputClass}>
            <option value="">None</option>
            {codes.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Points (one per line)">
        <textarea name={`${n}.points`} rows={4} defaultValue={panel?.points.join("\n") ?? ""} className={inputClass} />
      </Field>
      <div className="flex flex-wrap gap-3">
        <Field label="Key formula (optional)" className="min-w-56 flex-1">
          <input name={`${n}.formula`} maxLength={120} defaultValue={panel?.formula ?? ""} className={inputClass} />
        </Field>
        <Field label="Animation">
          <select name={`${n}.animation`} defaultValue={panel?.animation ?? ""} className={inputClass}>
            <option value="">None</option>
            {ANIMATION_KEYS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Table (optional)">
        <textarea name={`${n}.table`} rows={3} defaultValue={tableToText(panel?.table ?? null)} className={inputClass} />
      </Field>
      <div className="flex flex-wrap gap-4 text-sm">
        {panel?.diagram && (
          <label className="flex items-center gap-2">
            <input type="checkbox" name={`${n}.diagram`} value="keep" defaultChecked />
            Keep the diagram &quot;{panel.diagram.title}&quot;
          </label>
        )}
        {panel && (
          <label className="flex items-center gap-2 text-red-700">
            <input type="checkbox" name={`${n}.remove`} value="yes" />
            Remove this panel
          </label>
        )}
      </div>
    </fieldset>
  );
}
