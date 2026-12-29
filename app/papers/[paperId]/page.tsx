import { io } from "next/cache";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { MarkAgain } from "@/components/exam/MarkAgain";
import { McqReview, WrittenReview } from "@/components/exam/Review";
import { AppHeader } from "@/components/layout/AppHeader";
import { HomeMarkSteps, HomeMarking } from "@/components/papers/HomeMarking";
import { PaperSheet } from "@/components/papers/PaperSheet";
import { RichText } from "@/components/papers/RichText";
import { Icon } from "@/components/ui/Icon";
import { aiProvider } from "@/lib/ai/provider";
import { formatMarks, gradeBand, isBlankAnswer, parseMarking, percent } from "@/lib/exam/paper";
import { parseAnswerPhotos, signedPhotoUrls } from "@/lib/exam/photos";
import { answeredOr, groupBySection, isWrittenKey, itemLabel, markedAtHome, parseKey, parsePaper, type PaperItem } from "@/lib/papers/paper";
import { getActiveStudent, isLearnerAccount } from "@/lib/students/active";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

// Handing in (and "Mark again") marks the written answers with AI in this request.
export const maxDuration = 300;


export default function PaperPage({ params, searchParams }: PageProps<"/papers/[paperId]">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading the paper…</p>}>
      <Paper params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Paper({
  params,
  searchParams,
}: {
  params: Promise<{ paperId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const id = z.uuid().safeParse((await params).paperId);
  if (!id.success) notFound();
  await io(); // sign-in checks and the paper clock depend on the current time
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");

  const [{ data: row }, active, learner] = await Promise.all([
    supabase
      .from("board_style_papers")
      .select(
        "id, student_id, title, total_marks, duration_minutes, paper, answers, answer_photos, started_at, submitted_at, mcq_score, score, marking, marked_at, students(display_name)",
      )
      .eq("id", id.data)
      .maybeSingle(),
    getActiveStudent(supabase),
    isLearnerAccount(supabase),
  ]);
  if (!row) notFound();
  const header = <AppHeader studentId={active?.id} studentName={active?.displayName} showParent={!learner} />;
  const studentName = row.students?.display_name ?? "Your child";

  if (!row.submitted_at) {
    const { data: canSit } = await supabase.rpc("can_write_progress", { p_student_id: row.student_id });
    return (
      <>
        {header}
        <PaperSheet
          paperId={row.id}
          title={row.title}
          totalMarks={row.total_marks}
          minutes={row.duration_minutes}
          started={row.started_at !== null}
          canSit={Boolean(canSit)}
          studentName={studentName}
          layout={parsePaper(row.paper).layout}
          fromBank={parsePaper(row.paper).bank !== undefined}
        />
      </>
    );
  }

  const { data: rawKey } = await supabase.rpc("board_style_paper_key", { p_paper_id: row.id });
  const paper = parsePaper(row.paper);
  const key = parseKey(rawKey);
  const answers = (row.answers ?? {}) as Record<string, number | string>;
  const marking = parseMarking(row.marking);
  const marked = row.marked_at !== null && row.score !== null;
  const score = marked ? Number(row.score) : null;
  const pct = score === null ? 0 : percent(score, row.total_marks);

  // Photos of handwritten answers, as short-lived links.
  const admin = createAdminSupabase();
  const photoPaths = parseAnswerPhotos(row.answer_photos);
  const photoUrls = admin && Object.keys(photoPaths).length > 0 ? await signedPhotoUrls(admin, photoPaths) : {};

  // Written answers are marked at home (each step against the model answer) for papers from the
  // question bank, for any paper when asked (?mark=home), and to change marks given at home.
  const askedHome = (await searchParams).mark === "home";
  const atHome = marked && markedAtHome(marking);
  const homeMarking = marked ? atHome && askedHome : askedHome || paper.bank !== undefined;
  const chose = (i: PaperItem) => i.or_prompt !== null && answeredOr(answers, i.id);
  const schemeOf = (i: PaperItem) => {
    const k = key[i.id];
    return isWrittenKey(k) ? (chose(i) && k.or ? k.or : k) : undefined;
  };
  const wasAnswered = (i: PaperItem) => !isBlankAnswer(answers[i.id]) || (photoPaths[i.id]?.length ?? 0) > 0;
  const toMark = paper.items.filter((i) => i.kind === "written" && schemeOf(i) && wasAnswered(i));

  const sections = groupBySection(paper);
  const gotFor = (i: PaperItem): number | null => {
    if (i.kind !== "written") {
      const k = key[i.id];
      return k && !isWrittenKey(k) ? (answers[i.id] === k.correct_option ? 1 : 0) : null;
    }
    return homeMarking ? (wasAnswered(i) ? null : 0) : (marking[i.id]?.awarded ?? null);
  };
  const sectionScore = (items: PaperItem[]) => items.reduce((n, i) => n + (gotFor(i) ?? 0), 0);

  const result = (
      <main className={`mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-6 sm:px-6 ${homeMarking ? "pb-32" : "pb-6"}`}>
        <Link href="/papers" className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm text-brand-700">
          <Icon name="chevronLeft" className="h-4 w-4" /> All papers
        </Link>
        <section className="flex flex-col items-center gap-2 rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">{row.title}</p>
          {homeMarking ? (
            <>
              <p className="text-lg font-semibold">Multiple choice: {row.mcq_score ?? 0} marks</p>
              <p className="max-w-md text-sm text-slate-600">
                {toMark.length > 0
                  ? "Now mark the written answers. Read each model answer, then give every step the marks it earned. A correct step counts even if the final answer is wrong, and any correct method is fine. Ask a parent to check."
                  : "No written questions were answered, so there is nothing to mark. Save to finish."}
              </p>
              {!marked && toMark.length > 0 && aiProvider() !== null && <MarkAgain attemptId={row.id} kind="paper" optional />}
            </>
          ) : marked && score !== null ? (
            <>
              <p className="text-4xl font-bold">
                {formatMarks(score)} <span className="text-2xl text-slate-500">/ {row.total_marks}</span>
              </p>
              <p className="font-semibold text-brand-700">
                {pct}% · Grade {gradeBand(pct)}
              </p>
              <p className="max-w-md text-sm text-slate-600">
                {pct >= 90
                  ? "Board-ready on these chapters. Try a longer paper or add more chapters."
                  : pct >= 75
                    ? "Very good. The marking below shows the steps that lost marks."
                    : pct >= 50
                      ? "Good effort. Read the marking scheme for each answer: the marks are in the steps."
                      : "Keep going. Revise these chapters, then try another paper."}
              </p>
              {atHome && (
                <p className="text-sm text-slate-600">
                  Written answers were marked at home with the marking steps.{" "}
                  <Link href={`/papers/${row.id}?mark=home`} className="inline-flex min-h-11 items-center font-medium text-brand-700 underline">
                    Change the marks
                  </Link>
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-lg font-semibold">Multiple choice: {row.mcq_score ?? 0} marks</p>
              <p className="text-sm text-slate-600">The written answers aren&apos;t marked yet.</p>
              <MarkAgain attemptId={row.id} kind="paper" />
              <Link href={`/papers/${row.id}?mark=home`} className="flex min-h-11 items-center text-sm font-medium text-brand-700 underline">
                Mark it yourself with the model answers
              </Link>
            </>
          )}
          <table className="mt-2 w-full max-w-sm text-left text-sm">
            <tbody>
              {sections.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="py-1.5 font-semibold">Section {s.id}</td>
                  <td className="py-1.5 text-slate-600">{s.name}</td>
                  <td className="py-1.5 text-right font-medium">
                    {s.items.every((i) => i.kind !== "written") || (marked && !homeMarking) ? formatMarks(sectionScore(s.items)) : "–"} / {s.marks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {sections.map((s) => (
          <section key={s.id} className="flex flex-col gap-4" aria-labelledby={`r-${s.id}`}>
            <h2 id={`r-${s.id}`} className="text-lg font-bold">
              Section {s.id}
              <span className="ml-2 text-sm font-normal text-slate-500">{s.name}</span>
            </h2>
            {s.items.map((i) => {
              const k = key[i.id];
              const got = gotFor(i);
              const c = i.part === "i" ? paper.cases.find((x) => x.number === i.number) : undefined;
              const useOr = i.kind === "written" && chose(i);
              const scheme = schemeOf(i);
              return (
                <div key={i.id} className="flex flex-col gap-3">
                  {c && (
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="font-semibold">
                        {c.number}. {c.title}
                      </p>
                      <RichText text={c.stem} className="mt-1 text-sm text-slate-700" />
                    </div>
                  )}
                  <article className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap gap-x-3 gap-y-2 sm:flex-nowrap">
                      <span className="shrink-0 font-semibold text-slate-500">{i.part ? `${i.number} (${i.part})` : `${i.number}.`}</span>
                      <div className="order-3 min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-0">
                        <RichText text={(useOr ? i.or_prompt : i.prompt) ?? ""} className="font-medium" />
                        {i.or_prompt && (
                          <p className="mt-1 text-xs text-slate-500">
                            {useOr ? "You answered the OR question (B)." : "You answered question (A); there was an OR choice."}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-slate-500">Chapter {i.chapter}</p>
                      </div>
                      <span
                        className={`ml-auto shrink-0 self-start rounded-full px-2 py-0.5 text-xs font-semibold ${
                          got === null ? "bg-slate-100 text-slate-600" : got >= i.marks ? "bg-emerald-50 text-emerald-800" : got > 0 ? "bg-amber-50 text-amber-800" : "bg-orange-50 text-orange-800"
                        }`}
                      >
                        {got === null ? "–" : formatMarks(got)} / {i.marks}
                      </span>
                    </div>
                    {i.kind !== "written" ? (
                      <McqReview options={i.options ?? []} chosen={answers[i.id]} keyItem={k && !isWrittenKey(k) ? k : undefined} />
                    ) : (
                      <WrittenReview
                        answer={typeof answers[i.id] === "string" ? (answers[i.id] as string) : ""}
                        keyItem={scheme}
                        mark={homeMarking ? null : (marking[i.id] ?? null)}
                        photos={photoUrls[i.id] ?? []}
                        marker={homeMarking && scheme && wasAnswered(i) ? <HomeMarkSteps id={i.id} scheme={scheme.marking_points} /> : undefined}
                      />
                    )}
                  </article>
                </div>
              );
            })}
          </section>
        ))}

        <Link
          href="/papers"
          className="flex h-12 items-center justify-center rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700 sm:self-start"
        >
          Make another paper
        </Link>
      </main>
  );

  return (
    <>
      {header}
      {homeMarking ? (
        <HomeMarking
          paperId={row.id}
          questions={toMark.map((i) => ({ id: i.id, label: itemLabel(i), steps: schemeOf(i)!.marking_points.length, marks: i.marks }))}
          initial={marked ? Object.fromEntries(Object.entries(marking).map(([id, m]) => [id, m.points.map((p) => p.awarded)])) : null}
          mcqScore={row.mcq_score ?? 0}
          totalMarks={row.total_marks}
        >
          {result}
        </HomeMarking>
      ) : (
        result
      )}
    </>
  );
}
