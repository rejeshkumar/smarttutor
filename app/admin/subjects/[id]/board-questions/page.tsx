import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { Breadcrumbs, Field, dangerButton, inputClass, primaryButton, secondaryButton } from "@/components/admin/fields";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { marksText } from "@/lib/board/papers";
import { parseMarkingPoints } from "@/lib/exam/paper";
import { publishBoardPaperQuestions, setBoardQuestionStatus, updateBoardQuestion } from "../../../board-actions";

type Show = "drafts" | "published" | "rejected";

export default function BoardQuestionsPage(props: PageProps<"/admin/subjects/[id]/board-questions">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <BoardQuestions {...props} />
    </Suspense>
  );
}

const KIND_LABEL: Record<string, string> = {
  mcq: "MCQ",
  assertion_reason: "Assertion-reason",
  very_short: "Very short",
  short: "Short answer",
  long: "Long answer",
  case_based: "Case based",
};

async function BoardQuestions({ params, searchParams }: PageProps<"/admin/subjects/[id]/board-questions">) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const query = await searchParams;
  const show: Show = query.show === "published" ? "published" : query.show === "rejected" ? "rejected" : "drafts";
  const paperFilter = z.uuid().safeParse(query.paper).data ?? null;

  const { data: subject, error } = await supabase
    .from("curriculum_versions")
    .select(
      `id, grade, subject,
       chapters(id, chapter_number, title, sections(id, section_code, title, sequence)),
       board_papers(id, year, exam, set_code,
         board_questions(id, question_number, sequence, marks, kind, prompt, options, answer, marking_points, has_figure,
           content_status, chapter_id, section_id))`,
    )
    .eq("id", id.data)
    .order("chapter_number", { referencedTable: "chapters" })
    .maybeSingle();
  if (error) throw error;
  if (!subject) notFound();

  const isDraft = (s: string) => s === "draft" || s === "review";
  const wanted = (s: string) => (show === "drafts" ? isDraft(s) : show === "published" ? s === "published" : s === "retired");
  const papers = subject.board_papers.filter((p) => !paperFilter || p.id === paperFilter);
  const all = papers.flatMap((p) => p.board_questions.map((q) => ({ ...q, paper: p })));
  const totals = {
    drafts: all.filter((q) => isDraft(q.content_status)).length,
    published: all.filter((q) => q.content_status === "published").length,
    rejected: all.filter((q) => q.content_status === "retired").length,
  };
  const shown = all
    .filter((q) => wanted(q.content_status))
    .sort((a, b) => b.paper.year - a.paper.year || a.paper.set_code.localeCompare(b.paper.set_code) || a.sequence - b.sequence);

  const chapters = subject.chapters.map((c) => ({ ...c, sections: [...c.sections].sort((a, b) => a.sequence - b.sequence) }));
  const placeOptions = [
    { value: "", label: "Not in this book" },
    ...chapters.flatMap((c) => [
      { value: c.id, label: `Ch ${c.chapter_number} ${c.title} (whole chapter)` },
      ...c.sections.map((s) => ({ value: `${c.id}:${s.id}`, label: `Ch ${c.chapter_number} › ${s.section_code} ${s.title}` })),
    ]),
  ];
  // Group by chapter, then section; questions outside the book come last.
  const groups = [
    ...chapters.map((c) => ({
      key: c.id,
      title: `Chapter ${c.chapter_number}: ${c.title}`,
      parts: [
        ...c.sections.map((s) => ({ key: s.id, title: `${s.section_code} ${s.title}`, items: shown.filter((q) => q.section_id === s.id) })),
        { key: `${c.id}-none`, title: "No section yet", items: shown.filter((q) => q.chapter_id === c.id && q.section_id === null) },
      ].filter((p) => p.items.length > 0),
    })),
    { key: "none", title: "Not matched to this book", parts: [{ key: "none", title: "", items: shown.filter((q) => q.chapter_id === null) }].filter((p) => p.items.length > 0) },
  ].filter((g) => g.parts.length > 0);

  const tab = (value: Show, label: string) => (
    <Link
      href={`?show=${value}${paperFilter ? `&paper=${paperFilter}` : ""}`}
      className={`rounded-full px-3 py-1 ${show === value ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-300"}`}
    >
      {label}
    </Link>
  );
  const filterPaper = paperFilter ? subject.board_papers.find((p) => p.id === paperFilter) : null;
  const draftsInPaper = filterPaper ? filterPaper.board_questions.filter((q) => isDraft(q.content_status) && q.chapter_id).length : 0;

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { href: `/admin/subjects/${subject.id}/board-papers`, label: "Board exam papers" },
          { label: "Questions" },
        ]}
      />
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Board exam questions</h1>
        <p className="text-sm text-slate-600">
          Check each question&apos;s wording against the paper, its answer, and the section it&apos;s in. Learners see published
          questions in that section of the lesson. Questions with a figure only show a short description of it.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <nav className="flex gap-2 text-sm" aria-label="Which questions">
          {tab("drafts", `To review (${totals.drafts})`)}
          {tab("published", `Published (${totals.published})`)}
          {tab("rejected", `Rejected (${totals.rejected})`)}
        </nav>
        {filterPaper && (
          <span className="flex items-center gap-2 text-sm text-slate-600">
            Paper: {filterPaper.year} set {filterPaper.set_code}
            <Link href={`?show=${show}`} className="underline">
              show all papers
            </Link>
          </span>
        )}
        {filterPaper && show === "drafts" && draftsInPaper > 0 && (
          <ActionForm
            action={publishBoardPaperQuestions}
            confirmMessage={`Publish ${draftsInPaper} questions of this paper? Learners see them in the lessons straight away.`}
          >
            <input type="hidden" name="paperId" value={filterPaper.id} />
            <button type="submit" className={primaryButton}>
              Publish all {draftsInPaper}
            </button>
          </ActionForm>
        )}
      </div>
      {groups.length === 0 && <p className="text-slate-600">No questions here.</p>}

      {groups.map((g) => (
        <section key={g.key} className="flex flex-col gap-3" aria-label={g.title}>
          <h2 className="text-lg font-semibold">{g.title}</h2>
          {g.parts.map((part) => (
            <div key={part.key} className="flex flex-col gap-2">
              {part.title && <h3 className="text-sm font-semibold text-slate-600">{part.title}</h3>}
              <ol className="grid gap-3 lg:grid-cols-2">
                {part.items.map((q) => {
                  const options = Array.isArray(q.options) ? (q.options as string[]) : [];
                  const points = parseMarkingPoints(q.marking_points);
                  const place = q.chapter_id ? (q.section_id ? `${q.chapter_id}:${q.section_id}` : q.chapter_id) : "";
                  return (
                    <li key={q.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4">
                      <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="rounded-full bg-slate-900 px-2 py-0.5 font-semibold text-white">
                          {marksText(Number(q.marks))} {Number(q.marks) === 1 ? "mark" : "marks"}
                        </span>
                        <span>
                          {q.paper.year} · set {q.paper.set_code} · Q{q.question_number}
                        </span>
                        <span>{KIND_LABEL[q.kind] ?? q.kind}</span>
                        {q.has_figure && <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">Has a figure</span>}
                      </p>
                      <p className="leading-snug font-semibold whitespace-pre-line">{q.prompt}</p>
                      {options.length > 0 && (
                        <ol className="flex flex-col gap-0.5 text-sm text-slate-700">
                          {options.map((o, i) => (
                            <li key={i}>
                              ({String.fromCharCode(97 + i)}) {o}
                            </li>
                          ))}
                        </ol>
                      )}
                      <details className="text-sm">
                        <summary className="cursor-pointer text-slate-600">Answer{points.length > 0 && " and marking"}</summary>
                        <p className="mt-1 whitespace-pre-line text-slate-700">{q.answer ?? "No answer yet."}</p>
                        {points.length > 0 && (
                          <ul className="mt-2 flex flex-col gap-1">
                            {points.map((p, i) => (
                              <li key={i} className="flex gap-2">
                                <span className="w-8 shrink-0 font-semibold text-emerald-700">{marksText(p.marks)}</span>
                                <span className="text-slate-700">{p.point}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </details>
                      <details className="text-sm">
                        <summary className="cursor-pointer text-slate-600">Edit</summary>
                        <ActionForm action={updateBoardQuestion} className="mt-2 flex flex-col gap-2" successMessage="Saved.">
                          <input type="hidden" name="id" value={q.id} />
                          <Field label="Section">
                            <select name="place" defaultValue={place} className={inputClass}>
                              {placeOptions.map((o) => (
                                <option key={o.value} value={o.value}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <Field label="Marks">
                            <input name="marks" type="number" step="0.5" min="0.5" max="10" defaultValue={Number(q.marks)} className={`${inputClass} w-24`} />
                          </Field>
                          <Field label="Question">
                            <textarea name="prompt" rows={5} defaultValue={q.prompt} className={inputClass} />
                          </Field>
                          <Field label="Answer">
                            <textarea name="answer" rows={4} defaultValue={q.answer ?? ""} className={inputClass} />
                          </Field>
                          <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" name="hasFigure" defaultChecked={q.has_figure} /> Needs a figure from the paper
                          </label>
                          <div>
                            <button type="submit" className={secondaryButton}>
                              Save
                            </button>
                          </div>
                        </ActionForm>
                      </details>
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                        {show !== "published" && (
                          <ActionForm action={setBoardQuestionStatus}>
                            <input type="hidden" name="id" value={q.id} />
                            <input type="hidden" name="status" value={show === "drafts" ? "published" : "draft"} />
                            <button type="submit" className={show === "drafts" ? primaryButton : secondaryButton}>
                              {show === "drafts" ? "Publish" : "Move back to review"}
                            </button>
                          </ActionForm>
                        )}
                        {show !== "rejected" && (
                          <ActionForm action={setBoardQuestionStatus}>
                            <input type="hidden" name="id" value={q.id} />
                            <input type="hidden" name="status" value="retired" />
                            <button type="submit" className={dangerButton}>
                              {show === "published" ? "Take out" : "Reject"}
                            </button>
                          </ActionForm>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
