import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { CheckAllQuestions } from "@/components/admin/CheckAllQuestions";
import { AiBadge, Breadcrumbs, dangerButton, primaryButton, secondaryButton } from "@/components/admin/fields";
import { getSubjectQuestions } from "@/lib/admin/repository";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { aiCheckNote, withoutAiCheckNote } from "@/lib/admin/validation";
import { aiProvider } from "@/lib/ai/provider";
import { checkChapterQuestions, setQuizQuestionStatus } from "../../../actions";

// The AI check reads a whole chapter's questions in one request.
export const maxDuration = 300;

const LETTERS = "ABCDEF";

export default function QuestionsPage(props: PageProps<"/admin/subjects/[id]/questions">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <Questions {...props} />
    </Suspense>
  );
}

async function Questions({ params, searchParams }: PageProps<"/admin/subjects/[id]/questions">) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const show = (await searchParams).show === "rejected" ? "rejected" : "drafts";
  const subject = await getSubjectQuestions(supabase, id.data);
  if (!subject) notFound();
  const ai = aiProvider();

  const isDraft = (s: string) => s === "draft" || s === "review";
  const wanted = (s: string) => (show === "drafts" ? isDraft(s) : s === "retired");
  const chapters = subject.chapters
    .map((c) => ({ ...c, shown: c.quiz_questions.filter((q) => wanted(q.content_status)) }))
    .filter((c) => c.shown.length > 0);
  const draftTotal = subject.chapters.reduce((n, c) => n + c.quiz_questions.filter((q) => isDraft(q.content_status)).length, 0);
  const rejectedTotal = subject.chapters.reduce((n, c) => n + c.quiz_questions.filter((q) => q.content_status === "retired").length, 0);
  const withDrafts = subject.chapters
    .filter((c) => c.quiz_questions.some((q) => isDraft(q.content_status)))
    .map((c) => ({ id: c.id, number: c.chapter_number, title: c.title }));

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { label: "Review questions" },
        ]}
      />
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Review quiz questions</h1>
        <p className="text-sm text-slate-600">
          Publish a question and it can appear in its section&apos;s quick check. Reject it and learners never see it.
        </p>
      </div>

      <nav className="flex gap-2 text-sm" aria-label="Which questions">
        <Link
          href="?show=drafts"
          className={`rounded-full px-3 py-1 ${show === "drafts" ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-300"}`}
        >
          To review ({draftTotal})
        </Link>
        <Link
          href="?show=rejected"
          className={`rounded-full px-3 py-1 ${show === "rejected" ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-300"}`}
        >
          Rejected ({rejectedTotal})
        </Link>
      </nav>

      {show === "drafts" && ai && withDrafts.length > 0 && <CheckAllQuestions chapters={withDrafts} aiLabel={ai.label} />}

      {chapters.length === 0 && (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-slate-600">
          {show === "drafts" ? "Nothing to review. Every question is published or rejected." : "No rejected questions."}
        </p>
      )}

      {chapters.map((c) => {
        const sectionNames = new Map(c.sections.map((s) => [s.id, `${s.section_code} ${s.title}`]));
        return (
          <section key={c.id} className="flex flex-col gap-3" aria-labelledby={`ch-${c.id}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id={`ch-${c.id}`} className="text-lg font-semibold">
                <Link href={`/admin/chapters/${c.id}#quiz`} className="hover:underline">
                  Chapter {c.chapter_number}: {c.title}
                </Link>{" "}
                <span className="text-sm font-normal text-slate-500">({c.shown.length})</span>
              </h2>
              {show === "drafts" && ai && (
                <ActionForm
                  action={checkChapterQuestions}
                  pendingMessage="Checking this chapter's questions. This usually takes under a minute."
                  className="flex items-center gap-2"
                >
                  <input type="hidden" name="chapterId" value={c.id} />
                  <button type="submit" className={secondaryButton}>
                    Check with AI
                  </button>
                </ActionForm>
              )}
            </div>
            <ol className="grid gap-3 lg:grid-cols-2">
              {c.shown.map((q) => {
                const options = Array.isArray(q.options) ? q.options.map(String) : [];
                const note = aiCheckNote(q.explanation);
                const explanation = withoutAiCheckNote(q.explanation);
                return (
                  <li key={q.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4">
                    <p className="flex items-center gap-2 text-xs text-slate-500">
                      {q.section_id ? sectionNames.get(q.section_id) : "Whole chapter"}
                      {q.source === "ai_draft" && <AiBadge />}
                    </p>
                    <p className="font-semibold leading-snug">{q.prompt}</p>
                    <ul className="flex flex-col gap-1 text-sm">
                      {options.map((o, i) => (
                        <li
                          key={i}
                          className={i === q.correct_option ? "rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-800" : "px-2 py-1 text-slate-700"}
                        >
                          {LETTERS[i]}. {o} {i === q.correct_option && <span aria-label="correct answer">✓</span>}
                        </li>
                      ))}
                    </ul>
                    {explanation && <p className="text-sm text-slate-600">{explanation}</p>}
                    {note && <p className="rounded-md bg-amber-50 px-2 py-1 text-sm text-amber-900">AI check: {note}</p>}
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                      {show === "drafts" ? (
                        <>
                          <ActionForm action={setQuizQuestionStatus}>
                            <input type="hidden" name="id" value={q.id} />
                            <input type="hidden" name="status" value="published" />
                            <button type="submit" className={primaryButton}>
                              Publish
                            </button>
                          </ActionForm>
                          <ActionForm action={setQuizQuestionStatus}>
                            <input type="hidden" name="id" value={q.id} />
                            <input type="hidden" name="status" value="retired" />
                            <button type="submit" className={dangerButton}>
                              Reject
                            </button>
                          </ActionForm>
                        </>
                      ) : (
                        <ActionForm action={setQuizQuestionStatus}>
                          <input type="hidden" name="id" value={q.id} />
                          <input type="hidden" name="status" value="draft" />
                          <button type="submit" className={secondaryButton}>
                            Move back to review
                          </button>
                        </ActionForm>
                      )}
                      <Link href={`/admin/questions/${q.id}`} className="ml-auto text-sm text-slate-600 underline">
                        Edit
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </>
  );
}
