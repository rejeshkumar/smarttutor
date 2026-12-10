import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { BoardPaperBulk } from "@/components/admin/BoardPaperBulk";
import { BoardPaperUpload } from "@/components/admin/BoardPaperUpload";
import { Breadcrumbs, dangerButton, secondaryButton } from "@/components/admin/fields";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { aiProvider } from "@/lib/ai/provider";
import { BOARD_EXAM_LABEL, CBSE_PAPERS_PAGE, CBSE_SCHEMES_PAGE, type BoardExam } from "@/lib/board/papers";
import { deleteBoardPaper, readBoardPaperWithAi } from "../../../board-actions";

// Reading one paper is one AI request with two PDFs.
export const maxDuration = 300;

export default function BoardPapersPage(props: PageProps<"/admin/subjects/[id]/board-papers">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <BoardPapers {...props} />
    </Suspense>
  );
}

async function BoardPapers({ params }: PageProps<"/admin/subjects/[id]/board-papers">) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();

  const { data: subject, error } = await supabase
    .from("curriculum_versions")
    .select(
      `id, grade, subject,
       chapters(id, sections(id)),
       board_papers(id, year, exam, set_code, paper_file_name, scheme_file_name, read_at, created_at,
         board_questions(id, content_status, chapter_id, section_id))`,
    )
    .eq("id", id.data)
    .maybeSingle();
  if (error) throw error;
  if (!subject) notFound();
  const ai = aiProvider();
  // Questions that sit in a chapter without a section, now that the chapter has sections.
  const sectioned = new Set(subject.chapters.filter((c) => c.sections.length > 0).map((c) => c.id));
  const canMatch = (q: { chapter_id: string | null; section_id: string | null; content_status: string }) =>
    q.content_status !== "retired" && q.section_id === null && q.chapter_id !== null && sectioned.has(q.chapter_id);

  const papers = [...subject.board_papers].sort(
    (a, b) => b.year - a.year || a.exam.localeCompare(b.exam) || a.set_code.localeCompare(b.set_code, undefined, { numeric: true }),
  );
  const label = (p: (typeof papers)[number]) =>
    `${p.year}${p.exam === "main" ? "" : ` ${BOARD_EXAM_LABEL[p.exam as BoardExam].toLowerCase()}`} · set ${p.set_code}`;
  const unread = papers.filter((p) => !p.read_at);
  const needMatching = papers.filter((p) => p.board_questions.some(canMatch));
  const years = [...new Set(papers.map((p) => p.year))];

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { label: "Board exam papers" },
        ]}
      />
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Past board exam papers</h1>
        <p className="text-sm text-slate-600">
          Add CBSE&apos;s past question papers. The AI reads each paper with its marking scheme, splits it into questions with their
          answers, and matches each question to the chapter and section it comes from. Learners see published questions in that
          section, with the year and marks, credited to CBSE.{" "}
          <Link href={`/admin/subjects/${subject.id}/board-questions`} className="font-medium text-brand-700 underline">
            Review the questions →
          </Link>
        </p>
      </div>

      <section aria-labelledby="add" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 id="add" className="text-lg font-semibold">
          Add papers
        </h2>
        <ol className="list-decimal pl-5 text-sm text-slate-600">
          <li>
            Download the subject&apos;s zip for a year from CBSE&apos;s{" "}
            <a href={CBSE_PAPERS_PAGE} target="_blank" rel="noreferrer" className="text-brand-700 underline">
              question papers page
            </a>{" "}
            and, if you can, the same year&apos;s zip from the{" "}
            <a href={CBSE_SCHEMES_PAGE} target="_blank" rel="noreferrer" className="text-brand-700 underline">
              marking schemes page
            </a>
            . For Class 10 Maths, use Mathematics Standard.
          </li>
          <li>Set the year, choose both zips below (no need to unzip), and add the ticked sets.</li>
        </ol>
        <BoardPaperUpload subjectId={subject.id} existing={papers.map((p) => `${p.year}|${p.exam}|${p.set_code}`)} />
      </section>

      <section aria-labelledby="papers" className="flex flex-col gap-4">
        <h2 id="papers" className="text-lg font-semibold">
          Papers ({papers.length})
        </h2>
        {papers.length === 0 && <p className="text-slate-600">No papers yet.</p>}
        {ai && (unread.length > 0 || needMatching.length > 0) && (
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
            {unread.length > 0 && <BoardPaperBulk mode="read" aiLabel={ai.label} papers={unread.map((p) => ({ id: p.id, label: label(p) }))} />}
            {needMatching.length > 0 && (
              <>
                <p className="text-xs text-slate-500">
                  Some questions are matched to a chapter but not a section, and that chapter now has sections.
                  Matching again puts them in a section; questions that already have one are left alone.
                </p>
                <BoardPaperBulk mode="match" aiLabel={ai.label} papers={needMatching.map((p) => ({ id: p.id, label: label(p) }))} />
              </>
            )}
          </div>
        )}
        {years.map((year) => (
          <div key={year} className="flex flex-col gap-2">
            <h3 className="font-semibold">{year}</h3>
            <ul className="flex flex-col divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {papers
                .filter((p) => p.year === year)
                .map((p) => {
                  const live = p.board_questions.filter((q) => q.content_status !== "retired");
                  const published = live.filter((q) => q.content_status === "published").length;
                  const drafts = live.length - published;
                  const noSection = live.filter((q) => q.chapter_id !== null && q.section_id === null).length;
                  const notInBook = live.filter((q) => q.chapter_id === null).length;
                  return (
                    <li key={p.id} className="flex flex-wrap items-center gap-3 p-4">
                      <div className="min-w-52 flex-1">
                        <p className="font-medium">
                          Set {p.set_code}
                          {p.exam !== "main" && <span className="ml-2 text-xs text-slate-500">{BOARD_EXAM_LABEL[p.exam as BoardExam]}</span>}
                        </p>
                        <p className="text-xs text-slate-500">
                          {p.scheme_file_name ? "With marking scheme" : "No marking scheme (the AI writes the answers)"}
                          {" · "}
                          {p.read_at ? (
                            <>
                              {live.length} questions: {published} published, {drafts} to review
                              {noSection > 0 && `, ${noSection} without a section`}
                              {notInBook > 0 && `, ${notInBook} not in this book`}
                            </>
                          ) : (
                            "Not read yet"
                          )}
                        </p>
                      </div>
                      {p.read_at && (
                        <Link href={`/admin/subjects/${subject.id}/board-questions?paper=${p.id}`} className={secondaryButton}>
                          Review
                        </Link>
                      )}
                      {ai && (
                        <ActionForm
                          action={readBoardPaperWithAi}
                          pendingMessage="Reading the paper and its marking scheme. This usually takes 1 to 3 minutes."
                          confirmMessage={p.read_at ? "Read this paper again? Its unpublished questions are replaced; published ones stay." : undefined}
                        >
                          <input type="hidden" name="paperId" value={p.id} />
                          <button type="submit" className={secondaryButton}>
                            {p.read_at ? "Read again" : "Read with AI"}
                          </button>
                        </ActionForm>
                      )}
                      <ActionForm
                        action={deleteBoardPaper}
                        confirmMessage={`Delete ${year} set ${p.set_code} and its ${live.length} questions? Learners stop seeing them.`}
                      >
                        <input type="hidden" name="paperId" value={p.id} />
                        <button type="submit" className={dangerButton}>
                          Delete
                        </button>
                      </ActionForm>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
