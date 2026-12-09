"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ChapterWithLessons } from "@/lib/curriculum/repository";
import { chapterKeyTerms, lockedSections, type SectionQuizState } from "@/lib/lesson/key-terms";
import { HighlightedParagraphs, KeyWordsList } from "./KeyTerms";
import { LessonVisualBlock } from "./LessonVisual";
import { SectionQuiz } from "./SectionQuiz";
import { useActiveTime } from "./useActiveTime";
import { useProgressSync } from "./useProgressSync";

type Props = {
  chapter: ChapterWithLessons;
  studentId: string;
  initialPageId: string | null;
  completedPageIds: string[];
  /** Quick-check state per section (sections without questions may be missing). */
  quizStatus: SectionQuizState[];
  /** Sections the learner has opened a page in; they never lock. */
  startedSectionIds: string[];
};

type View = { kind: "page" } | { kind: "quiz"; sectionId: string } | { kind: "keywords" };

export function LessonPlayer({ chapter, studentId, initialPageId, completedPageIds, quizStatus, startedSectionIds }: Props) {
  const router = useRouter();
  const pages = useMemo(
    () => chapter.sections.flatMap((s) => s.pages.map((p) => ({ ...p, sectionCode: s.code, sectionTitle: s.title }))),
    [chapter],
  );
  const [index, setIndex] = useState(() => {
    const wanted = Math.max(0, pages.findIndex((p) => p.id === initialPageId));
    // Never resume inside a locked section: go back to the last open page before it, whose
    // "Quick check" button leads on.
    const initialLocks = lockedSections(
      chapter.sections.map((s) => s.id),
      new Map(quizStatus.map((q) => [q.sectionId, q])),
      new Set(startedSectionIds),
    );
    let i = wanted;
    while (i > 0 && initialLocks.has(pages[i].sectionId)) i--;
    return i;
  });
  const [completed, setCompleted] = useState(() => new Set(completedPageIds));
  const [view, setView] = useState<View>({ kind: "page" });
  const [quiz, setQuiz] = useState(() => new Map(quizStatus.map((q) => [q.sectionId, q])));
  const started = useMemo(() => new Set(startedSectionIds), [startedSectionIds]);
  const locked = useMemo(
    () => lockedSections(chapter.sections.map((s) => s.id), quiz, started),
    [chapter.sections, quiz, started],
  );
  const keyWords = useMemo(() => chapterKeyTerms(chapter.sections.flatMap((s) => s.pages)), [chapter.sections]);
  const { state: saveState, save } = useProgressSync();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const firstRender = useRef(true);
  const page = pages[index];
  useActiveTime(studentId, page?.id);

  // Record that this page was opened (resume point).
  useEffect(() => {
    if (!page) return;
    void save({
      studentId,
      lessonPageId: page.id,
      completionStatus: completed.has(page.id) ? "completed" : "in_progress",
    });
    // On a new page, bring its start into view (the menu or the buttons may be far down) and
    // move keyboard focus to its heading. The first page opens where the browser put it.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    topRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the page changes
  }, [page?.id]);

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
  }

  function goTo(i: number) {
    closeMenu();
    setView({ kind: "page" });
    setIndex(i);
  }

  function openView(v: View) {
    closeMenu();
    setView(v);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    topRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  const hasQuiz = (sectionId: string) => (quiz.get(sectionId)?.questionCount ?? 0) > 0;

  if (!page) {
    return <main className="mx-auto max-w-3xl px-6 py-10">This chapter has no published lessons yet.</main>;
  }

  async function markDoneAndContinue() {
    setCompleted((prev) => new Set(prev).add(page.id));
    await save({ studentId, lessonPageId: page.id, completionStatus: "completed" });
    // The last page of a section with a quick check leads into it, until it's passed.
    const next = pages[index + 1];
    const endOfSection = !next || next.sectionId !== page.sectionId;
    if (endOfSection && hasQuiz(page.sectionId) && !quiz.get(page.sectionId)?.passed) {
      openView({ kind: "quiz", sectionId: page.sectionId });
      return;
    }
    if (next) goTo(index + 1);
  }

  function quizPassed(sectionId: string) {
    setQuiz((prev) => {
      const nextMap = new Map(prev);
      const current = prev.get(sectionId);
      nextMap.set(sectionId, { sectionId, questionCount: current?.questionCount ?? 1, passed: true });
      return nextMap;
    });
  }

  function afterQuiz(sectionId: string) {
    const si = chapter.sections.findIndex((s) => s.id === sectionId);
    const nextSection = chapter.sections.slice(si + 1).find((s) => s.pages.length > 0);
    if (!nextSection) {
      router.push("/dashboard");
      return;
    }
    goTo(pages.findIndex((p) => p.id === nextSection.pages[0].id));
  }

  function readSectionAgain(sectionId: string) {
    goTo(pages.findIndex((p) => p.sectionId === sectionId));
  }

  const done = completed.size;
  const isLast = index === pages.length - 1;
  const endOfSection = isLast || pages[index + 1].sectionId !== page.sectionId;
  const quizSection = view.kind === "quiz" ? chapter.sections.find((s) => s.id === view.sectionId) ?? null : null;
  const quizHasNext =
    quizSection !== null && chapter.sections.slice(chapter.sections.indexOf(quizSection) + 1).some((s) => s.pages.length > 0);
  const quizNext = endOfSection && hasQuiz(page.sectionId) && !quiz.get(page.sectionId)?.passed;
  const percent = Math.round((done / pages.length) * 100);

  const contents = (
    <ol className="flex flex-col gap-1">
      {chapter.sections.map((s) => {
        const here = s.pages.some((p) => p.id === page.id) || (view.kind === "quiz" && view.sectionId === s.id);
        const sectionDone = s.pages.filter((p) => completed.has(p.id)).length;
        const isLocked = locked.has(s.id);
        const q = quiz.get(s.id);
        return (
          <li key={s.id}>
            <details open={here} className="group rounded-lg">
              <summary className="flex cursor-pointer list-none items-start gap-2 rounded-lg px-2 py-2 font-semibold hover:bg-slate-100">
                <span aria-hidden className="mt-0.5 text-xs text-slate-400 transition group-open:rotate-90">▶</span>
                <span className={`flex-1 ${isLocked ? "text-slate-400" : ""}`}>
                  {s.code} {s.title}
                </span>
                <span className="shrink-0 text-xs font-normal text-slate-500">
                  {isLocked ? <span aria-label="locked">🔒</span> : `${sectionDone}/${s.pages.length}`}
                </span>
              </summary>
              <ol className="mb-2 ml-4 flex flex-col border-l border-slate-200">
                {isLocked && (
                  <li className="py-1.5 pr-2 pl-3 text-xs text-slate-500">Pass the quick check before this to open it.</li>
                )}
                {s.pages.map((p) => {
                  const i = pages.findIndex((x) => x.id === p.id);
                  const current = view.kind === "page" && i === index;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        disabled={isLocked}
                        aria-current={current ? "page" : undefined}
                        className={`-ml-px flex w-full items-start gap-2 border-l-2 py-1.5 pr-2 pl-3 text-left ${
                          current
                            ? "border-brand-600 bg-brand-50 font-semibold text-brand-700"
                            : "border-transparent text-slate-600 enabled:hover:bg-slate-50 enabled:hover:text-slate-900 disabled:text-slate-400"
                        }`}
                      >
                        <span aria-hidden className="w-4 shrink-0 text-emerald-600">
                          {completed.has(p.id) ? "✓" : ""}
                        </span>
                        <span>
                          {p.title}
                          {completed.has(p.id) && <span className="sr-only"> (done)</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
                {q && q.questionCount > 0 && (
                  <li>
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => openView({ kind: "quiz", sectionId: s.id })}
                      aria-current={view.kind === "quiz" && view.sectionId === s.id ? "page" : undefined}
                      className={`-ml-px flex w-full items-start gap-2 border-l-2 py-1.5 pr-2 pl-3 text-left ${
                        view.kind === "quiz" && view.sectionId === s.id
                          ? "border-brand-600 bg-brand-50 font-semibold text-brand-700"
                          : "border-transparent text-slate-600 enabled:hover:bg-slate-50 disabled:text-slate-400"
                      }`}
                    >
                      <span aria-hidden className="w-4 shrink-0 text-emerald-600">
                        {q.passed ? "✓" : ""}
                      </span>
                      <span>
                        Quick check
                        {q.passed && <span className="sr-only"> (passed)</span>}
                      </span>
                    </button>
                  </li>
                )}
              </ol>
            </details>
          </li>
        );
      })}
      {keyWords.length > 0 && (
        <li>
          <button
            type="button"
            onClick={() => openView({ kind: "keywords" })}
            aria-current={view.kind === "keywords" ? "page" : undefined}
            className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left font-semibold ${
              view.kind === "keywords" ? "bg-brand-50 text-brand-700" : "hover:bg-slate-100"
            }`}
          >
            <span className="w-3 text-xs" aria-hidden />
            <span className="flex-1">Key words</span>
            <span className="text-xs font-normal text-slate-500">{keyWords.length}</span>
          </button>
        </li>
      )}
    </ol>
  );

  const chapterSummary = (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Chapter {chapter.chapterNumber}</p>
      <p className="font-bold leading-snug">{chapter.title}</p>
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200" aria-hidden>
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${percent}%` }} />
        </div>
        <span>
          {done} of {pages.length} done
        </span>
      </div>
    </div>
  );

  const callouts: ReactNode[] = [];
  if (page.keyPoint)
    callouts.push(
      <Callout key="key" tone="violet" label="Remember" emoji="💡">
        <span className="font-medium">{page.keyPoint}</span>
      </Callout>,
    );
  if (page.formula)
    callouts.push(
      <Callout key="formula" tone="brand" label="Formula" emoji="🧮">
        <span className="font-mono text-lg">{page.formula}</span>
      </Callout>,
    );
  if (page.practicalExample)
    callouts.push(
      <Callout key="real" tone="amber" label="In real life" emoji="🏠">
        {page.practicalExample}
      </Callout>,
    );
  if (page.activity)
    callouts.push(
      <Callout key="try" tone="emerald" label="Try this" emoji="🧪">
        {page.activity}
      </Callout>,
    );

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-24 sm:px-6 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8 lg:pt-6">
      {/* Desktop: the chapter's contents stay beside the lesson. */}
      <nav aria-label="Chapter contents" className="hidden lg:block">
        <div className="sticky top-4 flex max-h-[calc(100vh-2rem)] flex-col gap-4 overflow-y-auto pr-1 text-sm">
          <Link href="/dashboard" className="text-brand-700 underline">
            ← Dashboard
          </Link>
          {chapterSummary}
          {contents}
        </div>
      </nav>

      <div className="flex min-w-0 flex-col gap-4">
        {/* Phones and tablets: contents fold away above the lesson. A quick check hides them (focus mode). */}
        <div className={`flex flex-col gap-3 lg:hidden ${view.kind === "quiz" ? "hidden" : ""}`}>
          <Link href="/dashboard" className="text-sm text-brand-700 underline">
            ← Dashboard
          </Link>
          <details ref={menuRef} className="rounded-xl border border-slate-200 bg-white text-sm shadow-sm">
            <summary className="flex cursor-pointer list-none items-center gap-3 p-3">
              <span className="flex-1">{chapterSummary}</span>
              <span className="shrink-0 rounded-md border border-slate-300 px-2 py-1 text-xs font-medium">Contents</span>
            </summary>
            <nav aria-label="Chapter contents" className="max-h-[60vh] overflow-y-auto border-t border-slate-100 p-2">
              {contents}
            </nav>
          </details>
        </div>

        <div ref={topRef} className="scroll-mt-4" />
        {quizSection && (
          <SectionQuiz
            key={quizSection.id}
            studentId={studentId}
            section={{ id: quizSection.id, code: quizSection.code, title: quizSection.title }}
            nextLabel={quizHasNext ? "Next section" : "Back to dashboard"}
            onPassed={() => quizPassed(quizSection.id)}
            onNext={() => afterQuiz(quizSection.id)}
            onReadAgain={() => readSectionAgain(quizSection.id)}
            pages={quizSection.pages.map((p) => ({
              id: p.id,
              title: p.title,
              text: [p.teachingText, p.keyPoint, p.formula, p.practicalExample].filter(Boolean).join(" "),
            }))}
            onOpenPage={(id) => goTo(pages.findIndex((p) => p.id === id))}
          />
        )}
        {view.kind === "keywords" && <KeyWordsList chapterNumber={chapter.chapterNumber} terms={keyWords} />}
        {view.kind === "page" && (
        <>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
          <span>
            {page.sectionCode} {page.sectionTitle} · Page {index + 1} of {pages.length}
          </span>
          <span aria-live="polite">
            {saveState === "saving" && "Saving…"}
            {saveState === "saved" && "Progress saved"}
            {saveState === "offline" && "Not saved. Check your connection."}
          </span>
        </div>

        <article className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="flex items-center gap-3 text-2xl font-bold leading-tight outline-none sm:text-3xl"
          >
            {page.visual?.icon && (
              <span
                aria-hidden
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-3xl sm:h-14 sm:w-14"
              >
                {page.visual.icon}
              </span>
            )}
            <span>{page.title}</span>
          </h1>

          <div className={callouts.length > 0 ? "grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]" : ""}>
            <HighlightedParagraphs
              key={page.id}
              paragraphs={page.teachingText
                .split(/\n\s*\n/)
                .map((para) => para.trim())
                .filter(Boolean)}
              terms={page.keyTerms}
            />
            {callouts.length > 0 && <aside className="flex flex-col gap-3 self-start">{callouts}</aside>}
          </div>

          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
            <LessonVisualBlock visual={page.visual} />
          </div>
        </article>
        </>
        )}
      </div>

      {/* Previous / next stay within reach at the bottom of the screen. */}
      {view.kind === "keywords" && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:pl-[calc(17rem+3.5rem)]">
            <button
              type="button"
              onClick={() => goTo(index)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium"
            >
              ← Back to the lesson
            </button>
          </div>
        </div>
      )}
      {view.kind === "page" && (
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:pl-[calc(17rem+3.5rem)]">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium disabled:opacity-40"
          >
            Previous
          </button>
          <span className="hidden text-sm text-slate-500 sm:inline">
            Page {index + 1} of {pages.length}
          </span>
          <button
            type="button"
            onClick={markDoneAndContinue}
            className="rounded-lg bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700"
          >
            {quizNext
              ? "Quick check →"
              : isLast
                ? completed.has(page.id)
                  ? "Chapter complete ✓"
                  : "Finish chapter"
                : "Got it, next page"}
          </button>
        </div>
      </div>
      )}
    </div>
  );
}

const TONES = {
  violet: "border-violet-200 bg-violet-50 text-violet-800",
  brand: "border-brand-100 bg-brand-50 text-brand-700",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
} as const;

function Callout({ tone, label, emoji, children }: { tone: keyof typeof TONES; label: string; emoji: string; children: ReactNode }) {
  return (
    <div className={`rounded-xl border px-4 py-3 ${TONES[tone]}`}>
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide">
        <span aria-hidden className="text-base">
          {emoji}
        </span>
        {label}
      </p>
      <div className="mt-1 text-slate-800">{children}</div>
    </div>
  );
}
