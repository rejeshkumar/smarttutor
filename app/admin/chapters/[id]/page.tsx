import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { AddPracticeButton } from "@/components/admin/AddPracticeButton";
import { AddVisualsButton } from "@/components/admin/AddVisualsButton";
import { ChapterPdfUpload } from "@/components/admin/ChapterPdfUpload";
import { MoveButtons } from "@/components/admin/MoveButtons";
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
import { getChapterForAdmin, textbookPdfUrl } from "@/lib/admin/repository";
import { aiProvider } from "@/lib/ai/provider";
import { ANIMATION_KEYS, parseVisual } from "@/lib/lesson/visual";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { parseKeyTerms } from "@/lib/lesson/key-terms";
import { PAGE_KIND_LABEL, isPageKind } from "@/lib/lesson/practice";
import { isMathsSubject } from "@/lib/exam/subject-style";
import { QUIZ_POOL_TARGET } from "@/lib/admin/validation";
import { Icon } from "@/components/ui/Icon";
import { sectionsOutOfOrder } from "@/lib/admin/section-order";
import {
  addChapterAnimations,
  addChapterKeyTerms,
  addSectionQuizQuestions,
  createSection,
  deleteChapter,
  deleteSection,
  draftChapterFromPdf,
  moveLessonPage,
  moveSection,
  sortSectionsByNumber,
  publishChapterPages,
  updateChapter,
  updateSection,
} from "../../actions";
import { makeChapterSummary } from "../../summary-actions";
import { parseSummary } from "@/lib/lesson/summary";

// Drafting a chapter with AI can take a few minutes; this also covers the page's server actions.
export const maxDuration = 300;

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
  const { data: summaryRow } = await supabase
    .from("chapter_summaries")
    .select("sheet, content_status, source, updated_at")
    .eq("chapter_id", chapter.id)
    .maybeSingle();
  const summaryPanels = summaryRow ? (parseSummary(summaryRow.sheet)?.panels.length ?? 0) : 0;
  const nextCode = `${chapter.chapter_number}.${chapter.sections.length + 1}`;
  const pdf = chapter.chapter_source_documents;
  const pdfUrl = pdf ? await textbookPdfUrl(supabase, pdf.storage_path) : null;
  const ai = aiProvider();
  const pageCount = chapter.sections.reduce((n, s) => n + s.lesson_pages.length, 0);
  // Pictures, animations and key words are for teaching pages; Maths problem pages draw their own.
  const teachingPages = chapter.sections.flatMap((s) => s.lesson_pages.filter((p) => p.kind === "teaching"));
  const teachingCount = teachingPages.length;
  const missingVisuals = teachingPages.filter((p) => p.visual === null).length;
  // Maths: sections with teaching pages and no worked examples yet.
  const isMaths = isMathsSubject(subject.subject);
  const sectionsWithLessons = chapter.sections.filter((s) => s.lesson_pages.some((p) => p.kind === "teaching")).length;
  const sectionsWithoutPractice = chapter.sections.filter(
    (s) => s.lesson_pages.some((p) => p.kind === "teaching") && !s.lesson_pages.some((p) => p.kind !== "teaching"),
  ).length;
  const withAnimation = teachingPages.filter((p) => parseVisual(p.visual)?.animation).length;
  const unpublishedCount = chapter.sections.reduce(
    (n, s) => n + s.lesson_pages.filter((p) => p.content_status === "draft" || p.content_status === "review").length,
    0,
  );
  const sectionCodes = new Map(chapter.sections.map((s) => [s.id, s.section_code]));
  const withKeyTerms = teachingPages.filter((p) => parseKeyTerms(p.key_terms).length > 0).length;
  const liveQuestions = chapter.quiz_questions.filter((q) => q.content_status !== "retired");
  const questionsPerSection = chapter.sections.map((s) => ({
    section: s,
    all: liveQuestions.filter((q) => q.section_id === s.id).length,
    published: liveQuestions.filter((q) => q.section_id === s.id && q.content_status === "published").length,
  }));
  const sectionsShort = questionsPerSection.filter((x) => x.section.lesson_pages.length > 0 && x.all < QUIZ_POOL_TARGET).length;
  const sectionsWithQuiz = questionsPerSection.filter((x) => x.published > 0).length;
  const draftQuestions = chapter.quiz_questions.filter((q) => q.content_status === "draft" || q.content_status === "review").length;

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

      <section aria-labelledby="ai-draft" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 id="ai-draft" className="text-lg font-semibold">
          Draft lessons with AI
        </h2>
        <p className="text-sm text-slate-600">
          The AI reads the textbook PDF and drafts sections, lesson pages and quiz questions. Everything is saved as a{" "}
          <strong>draft</strong>, so learners see nothing until you review each page and publish it.
        </p>
        {!pdf ? (
          <p className="text-sm text-slate-500">Upload the chapter&apos;s textbook PDF above first.</p>
        ) : !ai ? (
          <p className="text-sm text-amber-800">
            AI drafting isn&apos;t switched on yet. Add a <code>GEMINI_API_KEY</code> environment variable in Vercel
            (Project settings, Environment Variables), then redeploy.
          </p>
        ) : (
          <ActionForm
            action={draftChapterFromPdf}
            pendingMessage={`Reading ${pdf.file_name} and drafting the chapter. This usually takes one to three minutes; keep this page open.`}
            confirmMessage={
              pageCount > 0
                ? `This chapter already has ${pageCount} lesson pages. The AI drafts will be added alongside them (matching section numbers get extra pages). Continue?`
                : undefined
            }
            className="flex flex-wrap items-center gap-3"
          >
            <input type="hidden" name="chapterId" value={chapter.id} />
            <button type="submit" className={primaryButton}>
              Draft from PDF
            </button>
            <span className="text-xs text-slate-500">Uses {ai.label}.</span>
          </ActionForm>
        )}
        {pdf && ai && missingVisuals > 0 && pageCount > 0 && (
          <AddVisualsButton chapterId={chapter.id} missing={missingVisuals} total={teachingCount} />
        )}
        {pdf && ai && isMaths && sectionsWithLessons > 0 && (
          <AddPracticeButton chapterId={chapter.id} todo={sectionsWithoutPractice} total={sectionsWithLessons} />
        )}
        {ai && pageCount > 0 && (
          <ActionForm
            action={addChapterAnimations}
            pendingMessage="Matching animations to the lesson pages. This usually takes under a minute."
            className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3"
          >
            <input type="hidden" name="chapterId" value={chapter.id} />
            <button type="submit" className={secondaryButton}>
              Find animations with AI
            </button>
            <span className="text-xs text-slate-500">
              {withAnimation} of {teachingCount} lesson pages have an animation. The AI adds one of the app&apos;s{" "}
              {ANIMATION_KEYS.length} built-in animations where it fits; icons, diagrams and text stay as they are.
            </span>
          </ActionForm>
        )}
        {ai && teachingCount > 0 && withKeyTerms < teachingCount && (
          <ActionForm
            action={addChapterKeyTerms}
            pendingMessage="Picking key words for each lesson page. This usually takes under a minute."
            className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3"
          >
            <input type="hidden" name="chapterId" value={chapter.id} />
            <button type="submit" className={secondaryButton}>
              Find key words with AI
            </button>
            <span className="text-xs text-slate-500">
              {withKeyTerms} of {teachingCount} lesson pages have key words. The AI picks 3 to 5 per page with a short meaning;
              learners see them highlighted straight away, and you can edit them on each page.
            </span>
          </ActionForm>
        )}
        {ai && pageCount > 0 && sectionsShort > 0 && (
          <ActionForm
            action={addSectionQuizQuestions}
            pendingMessage="Writing quick-check questions for each section. This usually takes under a minute."
            className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3"
          >
            <input type="hidden" name="chapterId" value={chapter.id} />
            <button type="submit" className={secondaryButton}>
              Write quick-check questions with AI
            </button>
            <span className="text-xs text-slate-500">
              {sectionsShort} sections have fewer than {QUIZ_POOL_TARGET} questions. The AI writes the rest from the
              lesson pages, as drafts for you to check and publish.
            </span>
          </ActionForm>
        )}
      </section>

      <section aria-labelledby="summary-sheet" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="summary-sheet" className="text-lg font-semibold">
            Summary sheet
          </h2>
          {summaryRow && <StatusBadge status={summaryRow.content_status} />}
          {summaryRow?.source === "ai_draft" && <AiBadge />}
        </div>
        <p className="text-sm text-slate-600">
          A one-page visual summary of the chapter for quick revision: coloured panels with key points, diagrams,
          formulas and exam traps. Learners open it from the chapter&apos;s contents and can print it or save it as a PDF.
        </p>
        {summaryRow ? (
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/admin/chapters/${chapter.id}/summary`} className={primaryButton}>
              {summaryRow.content_status === "published" ? "View and edit the sheet" : "Review, edit and publish"}
            </Link>
            <span className="text-xs text-slate-500">
              {summaryPanels} panels ·{" "}
              {summaryRow.content_status === "published" ? "learners can see it" : "a draft: learners don't see it yet"}
            </span>
          </div>
        ) : !ai ? (
          <p className="text-sm text-amber-800">Switch on AI drafting (see above) to write the sheet with AI.</p>
        ) : teachingCount === 0 ? (
          <p className="text-sm text-slate-500">Draft the chapter&apos;s lessons first; the sheet is written from them.</p>
        ) : (
          <ActionForm
            action={makeChapterSummary}
            pendingMessage="Writing the summary sheet from the lessons. This usually takes under a minute."
            className="flex flex-wrap items-center gap-3"
          >
            <input type="hidden" name="chapterId" value={chapter.id} />
            <button type="submit" className={secondaryButton}>
              Make summary sheet with AI
            </button>
            <span className="text-xs text-slate-500">Written from the {teachingCount} lesson pages, saved as a draft.</span>
          </ActionForm>
        )}
      </section>

      <section aria-labelledby="sections" className="flex flex-col gap-4">
        <h2 id="sections" className="text-xl font-bold">
          Sections and lesson pages
        </h2>
        {chapter.sections.length === 0 && (
          <p className="text-slate-600">No sections yet. Add the first one below, then add lesson pages to it.</p>
        )}
        {pageCount > 0 && unpublishedCount === 0 && (
          <p className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
            All lesson pages in this chapter are published (retired pages stay hidden).
            {subject.status !== "published" && " Learners see them once the subject is published too."}
          </p>
        )}
        {(unpublishedCount > 0 || draftQuestions > 0) && (
          <ActionForm
            action={publishChapterPages}
            pendingMessage="Publishing…"
            confirmMessage={`Publish all ${unpublishedCount} draft lesson pages and ${draftQuestions} draft quiz questions in this chapter? Only do this after reviewing them. Learners see them once the subject is published too.`}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4"
          >
            <input type="hidden" name="chapterId" value={chapter.id} />
            <button type="submit" className={primaryButton}>
              Publish all pages and questions
            </button>
            <span className="text-sm text-slate-600">
              {unpublishedCount} of {pageCount} lesson pages and {draftQuestions} quiz questions are still drafts.
              {subject.status !== "published" && " Learners see them once the subject is published too."}
            </span>
          </ActionForm>
        )}
        {sectionsOutOfOrder(chapter.sections.map((x) => x.section_code)) && (
          <ActionForm
            action={sortSectionsByNumber}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
          >
            <input type="hidden" name="chapterId" value={chapter.id} />
            <span className="flex-1 text-sm text-amber-900">
              Sections aren&apos;t in book order, so learners see them in this order too.
            </span>
            <button type="submit" className={secondaryButton}>
              Sort by section number
            </button>
          </ActionForm>
        )}
        <ol className="flex flex-col gap-4">
          {chapter.sections.map((s, si) => (
            <li
              key={s.id}
              id={`section-${s.id}`}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5"
            >
              {/* Read mode: the section at a glance; editing and deleting sit behind a tap. */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h3 className="font-semibold text-slate-900">
                    <span className="text-slate-500">{s.section_code}</span> {s.title}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {s.lesson_pages.length} {s.lesson_pages.length === 1 ? "page" : "pages"}
                    {s.source_page_start != null &&
                      ` · book p. ${s.source_page_start}${s.source_page_end != null && s.source_page_end !== s.source_page_start ? `–${s.source_page_end}` : ""}`}
                    {` · ${questionsPerSection[si].published} of ${questionsPerSection[si].all} quiz questions live`}
                  </p>
                </div>
                <details className="relative shrink-0">
                  <summary
                    aria-label={`More for section ${s.section_code}`}
                    className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                  >
                    <Icon name="more" className="h-5 w-5" />
                  </summary>
                  <div className="absolute right-0 z-10 mt-2 flex w-48 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                    <div className="flex items-center justify-between gap-2 text-sm text-slate-600">
                      Move
                      <MoveButtons
                        id={s.id}
                        action={moveSection}
                        isFirst={si === 0}
                        isLast={si === chapter.sections.length - 1}
                        label={`section ${s.section_code}`}
                      />
                    </div>
                    <ActionForm
                      action={deleteSection}
                      confirmMessage={`Delete section ${s.section_code} and its ${s.lesson_pages.length} lesson pages?`}
                    >
                      <input type="hidden" name="id" value={s.id} />
                      <button type="submit" className={`${dangerButton} w-full`}>
                        Delete section
                      </button>
                    </ActionForm>
                  </div>
                </details>
              </div>
              <details className="group">
                <summary className="cursor-pointer list-none text-sm font-semibold text-brand-700 group-open:mb-3">
                  <Icon name="pencil" className="mr-1 inline h-4 w-4 -translate-y-px" />
                  Edit section
                </summary>
                <ActionForm action={updateSection} successMessage="Saved." className="flex flex-wrap items-end gap-3">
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
              </details>

              {s.lesson_pages.length > 0 && (
                <ol className="flex flex-col divide-y divide-slate-100 rounded-lg border border-slate-100">
                  {s.lesson_pages.map((p, pi) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <Link href={`/admin/pages/${p.id}`} className="flex-1 hover:underline">
                        <span className="mr-2 text-sm text-slate-500">{pi + 1}.</span>
                        {isPageKind(p.kind) && p.kind !== "teaching" && (
                          <span className="mr-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                            {PAGE_KIND_LABEL[p.kind]}
                          </span>
                        )}
                        {p.title}
                      </Link>
                      {p.source === "ai_draft" && <AiBadge />}
                      {p.visual !== null && (
                        <span title="Has a picture" className="text-slate-500">
                          <Icon name="chart" className="h-4 w-4" />
                        </span>
                      )}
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

      <section aria-labelledby="quiz-heading" id="quiz" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-xl font-bold" id="quiz-heading">
            Quiz questions
          </h2>
          <Link href={`/admin/subjects/${subject.id}/questions`} className="text-sm font-medium text-brand-700 underline">
            {draftQuestions > 0 ? `Review ${draftQuestions} draft questions →` : "Review questions →"}
          </Link>
        </div>
        {chapter.quiz_questions.length === 0 ? (
          <p className="text-slate-600">No quiz questions yet. Draft them from the PDF above.</p>
        ) : (
          <ol className="flex flex-col divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {chapter.quiz_questions.map((q, qi) => (
              <li key={q.id} className="flex items-center justify-between gap-3 px-4 py-2">
                <Link href={`/admin/questions/${q.id}`} className="flex-1 hover:underline">
                  <span className="mr-2 text-sm text-slate-500">{qi + 1}.</span>
                  {q.prompt}
                  {q.section_id && sectionCodes.has(q.section_id) && (
                    <span className="ml-2 text-xs text-slate-500">({sectionCodes.get(q.section_id)})</span>
                  )}
                </Link>
                {q.source === "ai_draft" && <AiBadge />}
                <StatusBadge status={q.content_status} />
              </li>
            ))}
          </ol>
        )}
        <p className="text-sm text-slate-500">
          Each section with published questions ends with a quick check of 3 of them, picked at random. Learners need 2
          right to open the next section. {sectionsWithQuiz} of {chapter.sections.length} sections have a quick check
          now.
        </p>
        <p className="text-sm text-slate-500">
          The chapter test uses 5 of these published questions as Section A, plus written 2, 3 and 4 mark questions.{" "}
          <Link href={`/admin/subjects/${subject.id}/exam-questions`} className="font-medium text-brand-700 underline">
            Chapter test questions →
          </Link>
        </p>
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
