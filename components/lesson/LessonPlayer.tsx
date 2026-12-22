"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ChapterWithLessons } from "@/lib/curriculum/repository";
import type { BuddyStyle } from "@/lib/buddy/style";
import { yearsText } from "@/lib/board/papers";
import { boardPageFor, pageTag, quickCheckTag } from "@/lib/board/tags";
import { parseFormula } from "@/lib/lesson/formula";
import { problemPlainText } from "@/lib/lesson/practice";
import { chapterKeyTerms, lockedSections, type SectionQuizState } from "@/lib/lesson/key-terms";
import { AskTutor } from "./AskTutor";
import { BoardQuestionsView, boardGroups, type BoardGroup, type BoardQuestion } from "./BoardQuestions";
import { HighlightedParagraphs, KeyWordsList } from "./KeyTerms";
import { LessonVisualBlock } from "./LessonVisual";
import { KindTag, MathsPractice } from "./MathsPractice";
import { SectionQuiz } from "./SectionQuiz";
import { useActiveTime } from "./useActiveTime";
import { useProgressSync } from "./useProgressSync";
import { pendingFor } from "@/lib/progress/queue";
import { Icon } from "@/components/ui/Icon";

type Props = {
  chapter: ChapterWithLessons;
  studentId: string;
  initialPageId: string | null;
  completedPageIds: string[];
  /** Quick-check state per section (sections without questions may be missing). */
  quizStatus: SectionQuizState[];
  /** Sections the learner has opened a page in; they never lock. */
  startedSectionIds: string[];
  /** The chapter has a chapter test (published written questions). */
  hasExam?: boolean;
  /** The chapter has a summary sheet (/learn/<slug>/summary). */
  hasSummary?: boolean;
  /** Published past board exam questions of the chapter. */
  boardQuestions?: BoardQuestion[];
  /** Past board model answers are paid-only for this family. */
  boardAnswersLocked?: boolean;
  /** How Tara, the study buddy, talks to this learner. */
  buddyStyle?: BuddyStyle;
};

type View =
  | { kind: "page" }
  | { kind: "quiz"; sectionId: string }
  | { kind: "keywords" }
  // pageId: only the past-paper questions tagged on that page.
  | { kind: "board"; sectionId: string | null; pageId?: string };

export function LessonPlayer({
  chapter,
  studentId,
  initialPageId,
  completedPageIds,
  quizStatus,
  startedSectionIds,
  hasExam = false,
  hasSummary = false,
  boardQuestions = [],
  boardAnswersLocked = false,
  buddyStyle: initialBuddyStyle = "english",
}: Props) {
  const [buddyStyle, setBuddyStyle] = useState<BuddyStyle>(initialBuddyStyle);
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
  // Which sections use each key word, so its sheet can say "Also in 6.1, 7.2".
  const termSections = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const s of chapter.sections)
      for (const p of s.pages)
        for (const t of p.keyTerms) {
          const list = map.get(t.term.toLowerCase()) ?? [];
          if (!list.includes(s.code)) list.push(s.code);
          map.set(t.term.toLowerCase(), list);
        }
    return map;
  }, [chapter.sections]);
  // Past board questions per section; questions matched only to the chapter sit under null.
  const board = useMemo(() => {
    const bySection = new Map<string | null, ReturnType<typeof boardGroups>>();
    const known = new Set(chapter.sections.map((s) => s.id));
    const keys: Array<string | null> = [...chapter.sections.map((s) => s.id), null];
    for (const key of keys) {
      const list = boardQuestions.filter((q) => (key === null ? !q.sectionId || !known.has(q.sectionId) : q.sectionId === key));
      if (list.length) bySection.set(key, boardGroups(list));
    }
    return bySection;
  }, [boardQuestions, chapter.sections]);
  const boardTotal = [...board.values()].reduce((n, g) => n + g.length, 0);
  // The page each section's past-paper question belongs to, for the tags in the contents.
  const pageBoard = useMemo(() => {
    const byPage = new Map<string, BoardGroup[]>();
    for (const s of chapter.sections) {
      const groups = board.get(s.id);
      if (!groups) continue;
      const texts = s.pages.map((p) => ({
        id: p.id,
        // Key words count like the title: they name what the page teaches.
        title: [p.title, ...p.keyTerms.map((t) => t.term)].join(" "),
        text: [p.teachingText, p.keyPoint, p.formula, p.practicalExample].filter(Boolean).join(" "),
      }));
      for (const g of groups) {
        const q = g.question;
        const id = boardPageFor([q.prompt, ...q.options, q.answer ?? ""].join(" "), texts);
        if (id) byPage.set(id, [...(byPage.get(id) ?? []), g]);
      }
    }
    return byPage;
  }, [board, chapter.sections]);
  const { state: saveState, save } = useProgressSync(studentId);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const firstRender = useRef(true);
  const page = pages[index];
  useActiveTime(studentId, page?.id);

  // Record that this page was opened (resume point).
  useEffect(() => {
    if (!page) return;
    // Pages finished without signal, then a reload before they were sent: the server doesn't know
    // them yet, so tick them here and carry on from the last one.
    if (firstRender.current) {
      const waiting = pendingFor(localStorage, studentId).filter((w) => pages.some((p) => p.id === w.lessonPageId));
      const done = waiting.filter((w) => w.completionStatus === "completed").map((w) => w.lessonPageId);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
      if (done.length > 0) setCompleted((prev) => new Set([...prev, ...done]));
      const last = pages.findIndex((p) => p.id === waiting.at(-1)?.lessonPageId);
      if (last >= 0 && last !== index && !locked.has(pages[last].sectionId)) {
        firstRender.current = false;
        setIndex(last);
        return;
      }
    }
    save(page.id, completed.has(page.id) ? "completed" : "in_progress");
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

  function markDoneAndContinue() {
    setCompleted((prev) => new Set(prev).add(page.id));
    // Kept on the phone first, so the next page opens at once, with or without signal.
    save(page.id, "completed");
    // The last page of a section with a quick check leads into it, until it's passed.
    const next = pages[index + 1];
    const endOfSection = !next || next.sectionId !== page.sectionId;
    if (endOfSection && hasQuiz(page.sectionId) && !quiz.get(page.sectionId)?.passed) {
      openView({ kind: "quiz", sectionId: page.sectionId });
      return;
    }
    if (next) goTo(index + 1);
    // The end of the chapter leads into the chapter test once the last page is done.
    else if (hasExam && completed.has(page.id)) router.push(`/exam/${chapter.slug}`);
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
                <Icon name="chevronRight" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-90" />
                <span className={`flex-1 ${isLocked ? "text-slate-500" : ""}`}>
                  {s.code} {s.title}
                </span>
                <span className="shrink-0 text-xs font-normal text-slate-500">
                  {isLocked ? (
                    <span aria-label="locked">
                      <Icon name="lock" className="h-4 w-4 text-slate-400" />
                    </span>
                  ) : (
                    `${sectionDone}/${s.pages.length}`
                  )}
                </span>
              </summary>
              <ol className="mb-2 ml-4 flex flex-col border-l border-slate-200">
                {isLocked && (
                  <li className="py-1.5 pr-2 pl-3 text-xs text-slate-500">Pass the quick check before this to open it.</li>
                )}
                {s.pages.map((p) => {
                  const i = pages.findIndex((x) => x.id === p.id);
                  const current = view.kind === "page" && i === index;
                  const tag = pageTag(pageBoard.get(p.id) ?? []);
                  const tagOpen = view.kind === "board" && view.pageId === p.id;
                  return (
                    <li key={p.id} className={tag ? "-ml-px border-l-2 border-amber-400 bg-amber-50/60" : undefined}>
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        disabled={isLocked}
                        aria-current={current ? "page" : undefined}
                        className={`-ml-px flex w-full items-start gap-2 border-l-2 py-3 pr-2 pl-3 text-left lg:py-1.5 ${
                          current
                            ? "border-brand-600 bg-brand-50 font-semibold text-brand-700"
                            : "border-transparent text-slate-600 enabled:hover:bg-slate-50 enabled:hover:text-slate-900 disabled:text-slate-500"
                        }`}
                      >
                        <span aria-hidden className="w-4 shrink-0 text-emerald-600">
                          {completed.has(p.id) && <Icon name="check" className="mt-0.5 h-4 w-4" />}
                        </span>
                        <span>
                          {p.title}
                          {completed.has(p.id) && <span className="sr-only"> (done)</span>}
                        </span>
                      </button>
                      {tag && (
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => openView({ kind: "board", sectionId: s.id, pageId: p.id })}
                          aria-current={tagOpen ? "page" : undefined}
                          aria-label={`${tag.label}: ${tag.detail}. Open the question`}
                          className="flex w-full flex-col items-start gap-0.5 pr-2 pb-1.5 pl-9 text-left disabled:opacity-60"
                        >
                          <span
                            className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                              tagOpen ? "border-amber-600 bg-amber-600 text-white" : "border-amber-500 bg-white text-amber-700"
                            }`}
                          >
                            {tag.label}
                          </span>
                          <span className="text-xs text-slate-500">{tag.detail}</span>
                        </button>
                      )}
                    </li>
                  );
                })}
                {/* With a quick check, the past papers hang off its tag instead. */}
                {(board.get(s.id)?.length ?? 0) > 0 && !(q && q.questionCount > 0) && (
                  <li>
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => openView({ kind: "board", sectionId: s.id })}
                      aria-current={view.kind === "board" && view.sectionId === s.id && !view.pageId ? "page" : undefined}
                      className={`-ml-px flex w-full items-start gap-2 border-l-2 py-3 pr-2 pl-3 text-left lg:py-1.5 ${
                        view.kind === "board" && view.sectionId === s.id && !view.pageId
                          ? "border-brand-600 bg-brand-50 font-semibold text-brand-700"
                          : "border-transparent text-slate-600 enabled:hover:bg-slate-50 disabled:text-slate-500"
                      }`}
                    >
                      <span aria-hidden className="w-4 shrink-0 text-amber-600">
                        <Icon name="star" className="mt-0.5 h-4 w-4" />
                      </span>
                      <span className="flex-1">Board exam questions</span>
                      <span className="text-xs font-normal text-slate-500">{board.get(s.id)?.length}</span>
                    </button>
                  </li>
                )}
                {q && q.questionCount > 0 && (
                  <li className="flex items-start">
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => openView({ kind: "quiz", sectionId: s.id })}
                      aria-current={view.kind === "quiz" && view.sectionId === s.id ? "page" : undefined}
                      className={`-ml-px flex min-w-0 flex-1 items-start gap-2 border-l-2 py-3 pr-2 pl-3 text-left lg:py-1.5 ${
                        view.kind === "quiz" && view.sectionId === s.id
                          ? "border-brand-600 bg-brand-50 font-semibold text-brand-700"
                          : "border-transparent text-slate-600 enabled:hover:bg-slate-50 disabled:text-slate-500"
                      }`}
                    >
                      <span aria-hidden className="w-4 shrink-0 text-emerald-600">
                        {q.passed && <Icon name="check" className="mt-0.5 h-4 w-4" />}
                      </span>
                      <span className="whitespace-nowrap">
                        Quick check
                        {q.passed && <span className="sr-only"> (passed)</span>}
                      </span>
                    </button>
                    {quickCheckTag(board.get(s.id)?.length ?? 0) && (
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => openView({ kind: "board", sectionId: s.id })}
                        aria-current={view.kind === "board" && view.sectionId === s.id && !view.pageId ? "page" : undefined}
                        aria-label={`${quickCheckTag(board.get(s.id)?.length ?? 0)}: see this section's board exam questions`}
                        className="my-1 mr-1 shrink-0 rounded-full border border-orange-500 bg-white px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-orange-700 enabled:hover:bg-orange-50 disabled:opacity-60"
                      >
                        {quickCheckTag(board.get(s.id)?.length ?? 0)}
                      </button>
                    )}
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
      {boardTotal > 0 && (
        <li>
          <button
            type="button"
            onClick={() => openView({ kind: "board", sectionId: null })}
            aria-current={view.kind === "board" && view.sectionId === null ? "page" : undefined}
            className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left font-semibold ${
              view.kind === "board" && view.sectionId === null ? "bg-brand-50 text-brand-700" : "hover:bg-slate-100"
            }`}
          >
            <Icon name="star" className="h-4 w-4 shrink-0 text-amber-600" />
            <span className="flex-1">Past board questions</span>
            <span className="text-xs font-normal text-slate-500">{boardTotal}</span>
          </button>
        </li>
      )}
      {hasSummary && (
        <li>
          <Link
            href={`/learn/${chapter.slug}/summary`}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left font-semibold hover:bg-slate-100"
          >
            <Icon name="file" className="h-4 w-4 shrink-0 text-teal-600" />
            <span className="flex-1">Summary sheet</span>
            <span className="text-xs font-normal text-slate-500">1 page</span>
          </Link>
        </li>
      )}
      <li>
        <Link
          href={`/revise?chapter=${encodeURIComponent(chapter.slug)}`}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left font-semibold hover:bg-slate-100"
        >
          <Icon name="bolt" className="h-4 w-4 shrink-0 text-orange-500" />
          <span className="flex-1">Quick revision</span>
          <span className="text-xs font-normal text-slate-500">5 min</span>
        </Link>
      </li>
      {hasExam && (
        <li>
          <Link
            href={`/exam/${chapter.slug}`}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left font-semibold hover:bg-slate-100"
          >
            <Icon name="file" className="h-4 w-4 shrink-0 text-slate-500" />
            <span className="flex-1">Chapter test</span>
            <span className="text-xs font-normal text-slate-500">MCQ + written</span>
          </Link>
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

  // One accent per page: the formula is typeset, Remember is a quiet note with a coloured edge,
  // and the rest read as short lines with an icon, so the page is one story, not a stack of boxes.
  const callouts: ReactNode[] = [];
  if (page.formula) callouts.push(<FormulaCard key="formula" text={page.formula} />);
  if (page.keyPoint)
    callouts.push(
      <div key="key" className="border-l-4 border-violet-500 py-0.5 pl-4">
        <p className="text-xs font-semibold text-violet-700">Remember</p>
        <p className="font-medium text-slate-800">{page.keyPoint}</p>
      </div>,
    );
  if (page.practicalExample)
    callouts.push(
      <IconLine key="real" icon="pin" label="In real life">
        {page.practicalExample}
      </IconLine>,
    );
  if (page.activity)
    callouts.push(
      <IconLine key="try" icon="flask" label="Try this">
        {page.activity}
      </IconLine>,
    );

  const sectionPages = pages.filter((p) => p.sectionId === page.sectionId);
  const posInSection = sectionPages.findIndex((p) => p.id === page.id);
  const segments = (
    <div className="flex gap-1" aria-hidden>
      {sectionPages.map((p, i) => (
        <span
          key={p.id}
          className={`h-1.5 flex-1 rounded-full ${
            i === posInSection ? "bg-brand-600/60" : completed.has(p.id) || i < posInSection ? "bg-brand-600" : "bg-slate-200"
          }`}
        />
      ))}
    </div>
  );
  const saveText = saveState === "saving" ? "saving…" : saveState === "saved" ? "saved" : saveState === "kept" ? "saved on this phone" : saveState === "failed" ? "not saved" : null;

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-24 sm:px-6 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8 lg:pt-6">
      {/* Desktop: the chapter's contents stay beside the lesson. */}
      <nav aria-label="Chapter contents" className="hidden lg:block">
        <div className="sticky top-4 flex max-h-[calc(100vh-2rem)] flex-col gap-4 overflow-y-auto pr-1 text-sm">
          <Link href="/dashboard" className="flex min-h-11 items-center text-brand-700 underline">
            ← Dashboard
          </Link>
          {chapterSummary}
          {contents}
        </div>
      </nav>

      <div className="flex min-w-0 flex-col gap-4">
        {/* Phones and tablets: a slim bar that stays at the top: close, where you are, and the
            chapter contents behind it. A quick check hides it (focus mode). */}
        <div
          className={`sticky top-0 z-20 -mx-4 -mt-4 flex flex-col gap-2 border-b border-slate-200/70 bg-slate-50/95 px-4 pt-3 pb-2.5 backdrop-blur sm:-mx-6 sm:px-6 lg:hidden ${
            view.kind === "quiz" ? "hidden" : ""
          }`}
        >
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              aria-label="Close the lesson and go Home"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-200"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </Link>
            <details ref={menuRef} className="min-w-0 flex-1">
              <summary className="flex cursor-pointer list-none items-center gap-2 min-h-11 rounded-xl px-1 py-0.5">
                <span className="min-w-0 flex-1 text-center">
                  <span className="block truncate text-sm font-semibold">
                    {view.kind === "keywords" ? "Key words" : view.kind === "board" ? "Past board questions" : `${page.sectionCode} ${page.sectionTitle}`}
                  </span>
                  <span className="block truncate text-xs text-slate-500" aria-live="polite">
                    Ch {chapter.chapterNumber} · page {index + 1} of {pages.length}
                    {saveText && ` · ${saveText}`}
                  </span>
                </span>
                <span className="shrink-0 rounded-lg bg-white px-2.5 py-2 text-xs font-medium shadow-sm ring-1 ring-slate-200">
                  Contents
                </span>
              </summary>
              <div className="absolute inset-x-4 top-full z-30 mt-1 flex max-h-[70vh] flex-col gap-3 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-xl sm:inset-x-6">
                {chapterSummary}
                <nav aria-label="Chapter contents">{contents}</nav>
              </div>
            </details>
          </div>
          {view.kind === "page" && segments}
        </div>

        {/* Cancels its own gap; the scroll margin keeps a new page clear of the sticky bar. */}
        <div ref={topRef} className="-mt-4 scroll-mt-28 lg:scroll-mt-4" />
        {quizSection && (
          <SectionQuiz
            key={quizSection.id}
            studentId={studentId}
            buddyStyle={buddyStyle}
            section={{ id: quizSection.id, code: quizSection.code, title: quizSection.title }}
            nextLabel={quizHasNext ? "Next section" : "Back to dashboard"}
            onPassed={() => quizPassed(quizSection.id)}
            onNext={() => afterQuiz(quizSection.id)}
            onReadAgain={() => readSectionAgain(quizSection.id)}
            pages={quizSection.pages.map((p) => ({
              id: p.id,
              title: p.title,
              text: [p.teachingText, p.keyPoint, p.formula, p.practicalExample, problemPlainText(p.problem)].filter(Boolean).join(" "),
            }))}
            onOpenPage={(id) => goTo(pages.findIndex((p) => p.id === id))}
          />
        )}
        {view.kind === "keywords" && <KeyWordsList chapterNumber={chapter.chapterNumber} terms={keyWords} />}
        {view.kind === "board" && (
          <BoardQuestionsView
            key={`${view.sectionId ?? "all"}:${view.pageId ?? ""}`}
            answersLocked={boardAnswersLocked}
            title={
              view.pageId
                ? pages.find((p) => p.id === view.pageId)?.title ?? chapter.title
                : view.sectionId === null
                ? `Chapter ${chapter.chapterNumber}: ${chapter.title}`
                : (() => {
                    const s = chapter.sections.find((x) => x.id === view.sectionId);
                    return s ? `${s.code} ${s.title}` : chapter.title;
                  })()
            }
            sections={
              view.sectionId === null
                ? [...chapter.sections.map((s) => ({ key: s.id, title: `${s.code} ${s.title}` as string | null })), { key: null, title: "Whole chapter" }]
                    .filter((s) => board.has(s.key))
                    .map((s) => ({ key: s.key ?? "chapter", title: s.title, groups: board.get(s.key)! }))
                : [
                    {
                      key: view.sectionId,
                      title: null,
                      groups: view.pageId ? pageBoard.get(view.pageId) ?? [] : board.get(view.sectionId) ?? [],
                    },
                  ]
            }
          />
        )}
        {view.kind === "board" && view.pageId && (board.get(view.sectionId)?.length ?? 0) > (pageBoard.get(view.pageId)?.length ?? 0) && (
          <button
            type="button"
            onClick={() => openView({ kind: "board", sectionId: view.sectionId })}
            className="self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            All {board.get(view.sectionId)?.length} past-paper questions in this section
          </button>
        )}
        {view.kind === "page" && (
        <>
        <div className="hidden flex-col gap-2 lg:flex">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
          <span>
            {page.sectionCode} {page.sectionTitle} · Page {index + 1} of {pages.length}
          </span>
          <span aria-live="polite">
            {saveState === "saving" && "Saving…"}
            {saveState === "saved" && "Progress saved"}
            {saveState === "kept" && "Saved on this device. It will be sent when you're back online."}
            {saveState === "failed" && "Not saved. Check your connection."}
          </span>
        </div>
        {segments}
        </div>

        <article className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          {/* Picture first: the animation explains best, so it opens the page. */}
          {page.visual?.animation && (
            <div className="mx-auto w-full max-w-xl">
              <LessonVisualBlock visual={page.visual} part="animation" />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            {page.kind !== "teaching" && page.problem && <KindTag kind={page.kind} title={page.title} />}
            {(() => {
              const tag = pageTag(pageBoard.get(page.id) ?? []);
              return (
                tag && (
                  <button
                    type="button"
                    onClick={() => openView({ kind: "board", sectionId: page.sectionId, pageId: page.id })}
                    className="flex flex-wrap items-center gap-2 self-start text-left text-xs"
                  >
                    <span className="flex items-center gap-1 rounded-full border border-amber-500 bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                      <Icon name="star" className="h-3.5 w-3.5" /> {tag.label}
                    </span>
                    <span className="text-slate-500">{tag.detail}</span>
                  </button>
                )
              );
            })()}
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold leading-tight outline-none sm:text-3xl">
              {page.title}
            </h1>
          </div>

          <div className={callouts.length > 0 ? "grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]" : ""}>
            <HighlightedParagraphs
              key={page.id}
              paragraphs={page.teachingText
                .split(/\n\s*\n/)
                .map((para) => para.trim())
                .filter(Boolean)}
              terms={page.keyTerms}
              alsoIn={termSections}
              sectionCode={page.sectionCode}
            />
            {callouts.length > 0 && <aside className="flex flex-col gap-5 self-start">{callouts}</aside>}
          </div>

          {page.kind !== "teaching" && page.problem && (
            <div className="w-full max-w-3xl">
              <MathsPractice key={page.id} kind={page.kind} problem={page.problem} />
            </div>
          )}

          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
            <LessonVisualBlock visual={page.visual} part="diagram" />
          </div>

          <AskTutor
            key={page.id}
            studentId={studentId}
            pageId={page.id}
            pageTitle={page.title}
            style={buddyStyle}
            onStyleChange={setBuddyStyle}
          />
        </article>
        {endOfSection && (board.get(page.sectionId)?.length ?? 0) > 0 && (
          <button
            type="button"
            onClick={() => openView({ kind: "board", sectionId: page.sectionId })}
            className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left hover:bg-amber-100"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-amber-600 ring-1 ring-amber-200">
              <Icon name="star" className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-slate-900">
                {board.get(page.sectionId)!.length} board exam{" "}
                {board.get(page.sectionId)!.length === 1 ? "question" : "questions"} came from this section
              </span>
              <span className="block text-sm text-slate-600">
                Asked in {yearsText(board.get(page.sectionId)!.flatMap((g) => g.asked))}. See them with their answers.
              </span>
            </span>
            <Icon name="chevronRight" className="h-5 w-5 shrink-0 text-slate-400" />
          </button>
        )}
        </>
        )}
      </div>

      {/* Previous / next stay within reach at the bottom of the screen. */}
      {(view.kind === "keywords" || view.kind === "board") && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:pl-[calc(17rem+3.5rem)]">
            <button
              type="button"
              onClick={() => goTo(index)}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium"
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
            aria-label="Previous page"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-slate-300 bg-white text-slate-700 disabled:opacity-40 sm:w-auto sm:px-4"
          >
            <span aria-hidden className="sm:hidden">
              ‹
            </span>
            <span className="hidden font-medium sm:inline">Previous</span>
          </button>
          <span className="hidden text-sm text-slate-500 sm:inline">
            Page {index + 1} of {pages.length}
          </span>
          <button
            type="button"
            onClick={markDoneAndContinue}
            className="h-12 flex-1 rounded-2xl bg-brand-600 px-5 font-semibold text-white shadow-md shadow-brand-600/30 hover:bg-brand-700 sm:flex-none"
          >
            {quizNext
              ? "Quick check →"
              : isLast
                ? completed.has(page.id)
                  ? hasExam
                    ? "Take the chapter test →"
                    : "Chapter complete ✓"
                  : "Finish chapter"
                : "Got it, next page"}
          </button>
        </div>
      </div>
      )}
    </div>
  );
}

/** The formula typeset large, with each symbol named underneath when the text says what it is. */
function FormulaCard({ text }: { text: string }) {
  const f = parseFormula(text);
  return (
    <figure className="rounded-2xl bg-slate-50 px-4 py-4 ring-1 ring-slate-200">
      <figcaption className="text-xs font-semibold text-brand-700">Formula</figcaption>
      <p className="py-2 text-center font-serif text-2xl tracking-wide text-slate-900 sm:text-3xl">{f.equation}</p>
      {f.symbols.length > 0 && (
        <dl
          className="grid gap-2 text-center text-xs text-slate-600"
          style={{ gridTemplateColumns: `repeat(${Math.min(f.symbols.length, 3)}, minmax(0, 1fr))` }}
        >
          {f.symbols.map((s) => (
            <div key={s.symbol}>
              <dt className="font-serif text-lg font-semibold italic text-slate-900">{s.symbol}</dt>
              <dd>{s.meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      {f.note && <p className="text-center text-sm text-slate-600">{f.note}</p>}
    </figure>
  );
}

function IconLine({ icon, label, children }: { icon: "pin" | "flask"; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <p className="text-slate-700">
        <span className="font-semibold text-slate-900">{label}.</span> {children}
      </p>
    </div>
  );
}
