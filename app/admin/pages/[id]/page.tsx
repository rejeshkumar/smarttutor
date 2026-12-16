import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { LessonPageFields } from "@/components/admin/LessonPageFields";
import { AiBadge, Breadcrumbs, dangerButton, primaryButton } from "@/components/admin/fields";
import { LessonVisualBlock } from "@/components/lesson/LessonVisual";
import { parseVisual } from "@/lib/lesson/visual";
import { MathsPractice } from "@/components/lesson/MathsPractice";
import { PAGE_KIND_LABEL, isPageKind, parseProblem } from "@/lib/lesson/practice";
import { getLessonPageForAdmin } from "@/lib/admin/repository";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { deleteLessonPage, updateLessonPage } from "../../actions";

export default function EditLessonPage({ params }: PageProps<"/admin/pages/[id]">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <EditPage params={params} />
    </Suspense>
  );
}

async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const page = await getLessonPageForAdmin(supabase, id.data);
  if (!page) notFound();
  const section = page.sections;
  const chapter = section.chapters;
  const subject = chapter.curriculum_versions;
  const kind = isPageKind(page.kind) ? page.kind : "teaching";
  const problem = parseProblem(kind, page.problem);

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { href: `/admin/chapters/${chapter.id}`, label: `Chapter ${chapter.chapter_number}` },
          { label: page.title },
        ]}
      />
      <h1 className="text-2xl font-bold">
        {section.section_code} {section.title}: page {page.sequence}
      </h1>
      {page.source === "ai_draft" && (
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <AiBadge /> Drafted by AI from the textbook PDF. Check it against the book, edit it, then set it to Published.
        </p>
      )}
      {kind !== "teaching" && (
        <section aria-labelledby="problem-preview" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <h2 id="problem-preview" className="text-lg font-semibold">
            {PAGE_KIND_LABEL[kind]} preview
          </h2>
          {problem ? (
            <>
              <p className="text-sm text-slate-600">This is how learners see it, after the teaching text. Try the buttons; edit it in the form underneath.</p>
              <div className="max-w-3xl">
                <MathsPractice kind={kind} problem={problem} />
              </div>
            </>
          ) : (
            <p className="text-sm text-amber-800">The problem is missing or incomplete, so learners only see the teaching text. Fill it in below.</p>
          )}
        </section>
      )}
      {parseVisual(page.visual) && (
        <section aria-labelledby="picture" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <h2 id="picture" className="text-lg font-semibold">
            Picture preview {parseVisual(page.visual)?.icon}
          </h2>
          <p className="text-sm text-slate-600">This is how learners see it below the teaching text. Edit it in the form underneath.</p>
          <LessonVisualBlock visual={parseVisual(page.visual)} />
        </section>
      )}
      <ActionForm
        key={page.id}
        action={updateLessonPage}
        successMessage="Saved."
        className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-5"
      >
        <input type="hidden" name="id" value={page.id} />
        <LessonPageFields page={page} />
        <button type="submit" className={primaryButton}>
          Save page
        </button>
      </ActionForm>
      <ActionForm action={deleteLessonPage} confirmMessage="Delete this lesson page? This can't be undone.">
        <input type="hidden" name="id" value={page.id} />
        <input type="hidden" name="chapterId" value={chapter.id} />
        <button type="submit" className={dangerButton}>
          Delete lesson page
        </button>
      </ActionForm>
    </>
  );
}
