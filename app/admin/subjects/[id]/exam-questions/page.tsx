import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { WriteAllExamQuestions } from "@/components/admin/WriteAllExamQuestions";
import { AiBadge, Breadcrumbs, dangerButton, primaryButton, secondaryButton } from "@/components/admin/fields";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { aiProvider } from "@/lib/ai/provider";
import { EXAM_BLUEPRINT, WRITTEN_POOL_TARGET, formatMarks, parseMarkingPoints } from "@/lib/exam/paper";
import { isMathsSubject, looksLikeTheoryQuestion } from "@/lib/exam/subject-style";
import { addChapterExamQuestions, publishChapterExamQuestions, retireTheoryExamQuestions, setExamQuestionStatus } from "../../../exam-actions";

// Writing one chapter's questions is one AI request.
export const maxDuration = 300;

type Show = "drafts" | "published" | "rejected";

export default function ExamQuestionsPage(props: PageProps<"/admin/subjects/[id]/exam-questions">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <ExamQuestions {...props} />
    </Suspense>
  );
}

async function ExamQuestions({ params, searchParams }: PageProps<"/admin/subjects/[id]/exam-questions">) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const showParam = (await searchParams).show;
  const show: Show = showParam === "published" ? "published" : showParam === "rejected" ? "rejected" : "drafts";

  const { data: subject, error } = await supabase
    .from("curriculum_versions")
    .select(
      `id, grade, subject,
       chapters(id, chapter_number, title,
         sections(id, section_code, title, sequence, lesson_pages(id)),
         exam_questions(id, marks, prompt, model_answer, marking_points, content_status, review_note, source, section_id, created_at),
         quiz_questions(id, content_status))`,
    )
    .eq("id", id.data)
    .order("chapter_number", { referencedTable: "chapters" })
    .maybeSingle();
  if (error) throw error;
  if (!subject) notFound();
  const ai = aiProvider();

  const isDraft = (s: string) => s === "draft" || s === "review";
  const wanted = (s: string) => (show === "drafts" ? isDraft(s) : show === "published" ? s === "published" : s === "retired");
  const count = (f: (s: string) => boolean) =>
    subject.chapters.reduce((n, c) => n + c.exam_questions.filter((q) => f(q.content_status)).length, 0);
  const totals = { drafts: count(isDraft), published: count((s) => s === "published"), rejected: count((s) => s === "retired") };

  const poolSize = (c: (typeof subject.chapters)[number], marks: 2 | 3 | 4) =>
    c.exam_questions.filter((q) => q.marks === marks && q.content_status !== "retired").length;
  const needsQuestions = subject.chapters.filter(
    (c) => c.sections.some((s) => s.lesson_pages.length > 0) && ([2, 3, 4] as const).some((m) => poolSize(c, m) < WRITTEN_POOL_TARGET[m]),
  );

  const maths = isMathsSubject(subject.subject);
  const isTheory = (q: { prompt: string }) => maths && looksLikeTheoryQuestion(q.prompt);
  const theoryCount = subject.chapters.reduce(
    (n, c) => n + c.exam_questions.filter((q) => q.content_status !== "retired" && isTheory(q)).length,
    0,
  );

  const tab = (value: Show, label: string) => (
    <Link
      href={`?show=${value}`}
      className={`rounded-full px-3 py-1 ${show === value ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-300"}`}
    >
      {label}
    </Link>
  );

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { label: "Chapter test questions" },
        ]}
      />
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Chapter test questions</h1>
        <p className="text-sm text-slate-600">
          Each chapter test has Section A ({EXAM_BLUEPRINT[0].wanted} multiple-choice questions from the published quick-check questions)
          and written Sections B, C and D (3 × 2 marks, 2 × 3 marks, 2 × 4 marks) picked at random from the published questions below.
          The AI marks learners&apos; written answers against the marking points, so make sure they add up and say what earns each mark.
        </p>
      </div>

      {ai && needsQuestions.length > 0 && (
        <WriteAllExamQuestions
          aiLabel={ai.label}
          chapters={needsQuestions.map((c) => ({ id: c.id, number: c.chapter_number, title: c.title }))}
        />
      )}

      {theoryCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm">
          <p className="max-w-2xl text-amber-900">
            <strong>{theoryCount} theory-style questions</strong> (define, explain, what is meant by) are marked below. CBSE Maths papers ask
            problems to solve instead. Take them out, then press &ldquo;Write with AI&rdquo; on each chapter to write problem questions in their place.
          </p>
          <ActionForm
            action={retireTheoryExamQuestions}
            confirmMessage={`Take out ${theoryCount} theory-style questions? Published ones leave the chapter tests straight away, so tests are shorter until you write and publish replacements.`}
          >
            <input type="hidden" name="subjectId" value={subject.id} />
            <button type="submit" className={dangerButton}>
              Take out {theoryCount}
            </button>
          </ActionForm>
        </div>
      )}

      <nav className="flex gap-2 text-sm" aria-label="Which questions">
        {tab("drafts", `To review (${totals.drafts})`)}
        {tab("published", `Published (${totals.published})`)}
        {tab("rejected", `Rejected (${totals.rejected})`)}
      </nav>

      {subject.chapters.map((c) => {
        const shown = c.exam_questions
          .filter((q) => wanted(q.content_status))
          .sort((a, b) => a.marks - b.marks || a.created_at.localeCompare(b.created_at));
        const drafts = c.exam_questions.filter((q) => isDraft(q.content_status)).length;
        const live = (m: number) => c.exam_questions.filter((q) => q.marks === m && q.content_status === "published").length;
        const mcq = c.quiz_questions.filter((q) => q.content_status === "published").length;
        const ready = live(2) + live(3) + live(4) > 0;
        if (shown.length === 0 && show !== "drafts") return null;
        const sectionNames = new Map(c.sections.map((s) => [s.id, `${s.section_code} ${s.title}`]));
        return (
          <section key={c.id} className="flex flex-col gap-3" aria-labelledby={`ch-${c.id}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id={`ch-${c.id}`} className="text-lg font-semibold">
                  <Link href={`/admin/chapters/${c.id}`} className="hover:underline">
                    Chapter {c.chapter_number}: {c.title}
                  </Link>
                </h2>
                <p className="text-xs text-slate-500">
                  Live: {mcq} MCQ · {live(2)} × 2 marks · {live(3)} × 3 marks · {live(4)} × 4 marks ·{" "}
                  {ready ? <span className="text-emerald-700">test is open to learners</span> : "no test yet (publish a written question)"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {ai && ([2, 3, 4] as const).some((m) => poolSize(c, m) < WRITTEN_POOL_TARGET[m]) && (
                  <ActionForm
                    action={addChapterExamQuestions}
                    pendingMessage="Writing questions with model answers and marking points. This usually takes under a minute."
                  >
                    <input type="hidden" name="chapterId" value={c.id} />
                    <button type="submit" className={secondaryButton}>
                      Write with AI
                    </button>
                  </ActionForm>
                )}
                {show === "drafts" && drafts > 0 && (
                  <ActionForm
                    action={publishChapterExamQuestions}
                    confirmMessage={`Publish all ${drafts} draft questions in chapter ${c.chapter_number}? Learners see them in the chapter test straight away.`}
                  >
                    <input type="hidden" name="chapterId" value={c.id} />
                    <button type="submit" className={primaryButton}>
                      Publish all {drafts}
                    </button>
                  </ActionForm>
                )}
              </div>
            </div>
            {shown.length > 0 && (
              <ol className="grid gap-3 lg:grid-cols-2">
                {shown.map((q) => {
                  const points = parseMarkingPoints(q.marking_points);
                  return (
                    <li key={q.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4">
                      <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="rounded-full bg-slate-900 px-2 py-0.5 font-semibold text-white">{q.marks} marks</span>
                        {q.section_id ? sectionNames.get(q.section_id) : "Whole chapter"}
                        {q.source === "ai_draft" && <AiBadge />}
                        {q.content_status !== "retired" && isTheory(q) && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">Theory-style</span>
                        )}
                      </p>
                      <p className="font-semibold leading-snug whitespace-pre-line">{q.prompt}</p>
                      {show === "rejected" && q.review_note && <p className="text-xs text-slate-500">{q.review_note}</p>}
                      <details className="text-sm">
                        <summary className="cursor-pointer text-slate-600">Model answer</summary>
                        <p className="mt-1 whitespace-pre-line text-slate-700">{q.model_answer}</p>
                      </details>
                      <ul className="flex flex-col gap-1 text-sm">
                        {points.map((p, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="w-8 shrink-0 font-semibold text-emerald-700">{formatMarks(p.marks)}</span>
                            <span className="text-slate-700">{p.point}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                        {show !== "published" && (
                          <ActionForm action={setExamQuestionStatus}>
                            <input type="hidden" name="id" value={q.id} />
                            <input type="hidden" name="status" value={show === "drafts" ? "published" : "draft"} />
                            <button type="submit" className={show === "drafts" ? primaryButton : secondaryButton}>
                              {show === "drafts" ? "Publish" : "Move back to review"}
                            </button>
                          </ActionForm>
                        )}
                        {show !== "rejected" && (
                          <ActionForm action={setExamQuestionStatus}>
                            <input type="hidden" name="id" value={q.id} />
                            <input type="hidden" name="status" value="retired" />
                            <button type="submit" className={dangerButton}>
                              {show === "published" ? "Take out" : "Reject"}
                            </button>
                          </ActionForm>
                        )}
                        <Link href={`/admin/exam-questions/${q.id}`} className="ml-auto text-sm text-slate-600 underline">
                          Edit
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        );
      })}
    </>
  );
}
