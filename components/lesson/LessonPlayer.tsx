"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChapterWithLessons } from "@/lib/curriculum/repository";
import { LessonVisualBlock } from "./LessonVisual";
import { useActiveTime } from "./useActiveTime";
import { useProgressSync } from "./useProgressSync";

type Props = {
  chapter: ChapterWithLessons;
  studentId: string;
  initialPageId: string | null;
  completedPageIds: string[];
};

export function LessonPlayer({ chapter, studentId, initialPageId, completedPageIds }: Props) {
  const pages = useMemo(
    () => chapter.sections.flatMap((s) => s.pages.map((p) => ({ ...p, sectionCode: s.code, sectionTitle: s.title }))),
    [chapter],
  );
  const [index, setIndex] = useState(() => Math.max(0, pages.findIndex((p) => p.id === initialPageId)));
  const [completed, setCompleted] = useState(() => new Set(completedPageIds));
  const { state: saveState, save } = useProgressSync();
  const headingRef = useRef<HTMLHeadingElement>(null);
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
    headingRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the page changes
  }, [page?.id]);

  if (!page) {
    return <main className="mx-auto max-w-3xl px-6 py-10">This chapter has no published lessons yet.</main>;
  }

  async function markDoneAndContinue() {
    setCompleted((prev) => new Set(prev).add(page.id));
    await save({ studentId, lessonPageId: page.id, completionStatus: "completed" });
    if (index < pages.length - 1) setIndex(index + 1);
  }

  const done = completed.size;
  const isLast = index === pages.length - 1;

  return (
    <div className="mx-auto grid w-full max-w-5xl flex-1 gap-8 px-6 py-8 md:grid-cols-[240px_1fr]">
      <nav aria-label="Chapter sections" className="flex flex-col gap-4 text-sm">
        <Link href="/dashboard" className="text-brand-700 underline">
          ← Dashboard
        </Link>
        <div>
          <p className="font-semibold text-slate-500">Chapter {chapter.chapterNumber}</p>
          <p className="font-bold">{chapter.title}</p>
          <p className="mt-1 text-slate-500">
            {done} of {pages.length} pages done
          </p>
        </div>
        <ol className="flex flex-col gap-3">
          {chapter.sections.map((s) => (
            <li key={s.id}>
              <p className="font-semibold">
                {s.code} {s.title}
              </p>
              <ol className="mt-1 flex flex-col gap-1 border-l border-slate-200 pl-3">
                {s.pages.map((p) => {
                  const i = pages.findIndex((x) => x.id === p.id);
                  const current = i === index;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => setIndex(i)}
                        aria-current={current ? "page" : undefined}
                        className={`text-left ${current ? "font-semibold text-brand-700" : "text-slate-600 hover:text-slate-900"}`}
                      >
                        {completed.has(p.id) ? "✓ " : ""}
                        {p.title}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}
        </ol>
      </nav>

      <main className="flex flex-col gap-6">
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>
            {page.sectionCode} {page.sectionTitle} · Page {index + 1} of {pages.length}
          </span>
          <span aria-live="polite">
            {saveState === "saving" && "Saving…"}
            {saveState === "saved" && "Progress saved"}
            {saveState === "offline" && "Not saved. Check your connection."}
          </span>
        </div>

        <article className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 ref={headingRef} tabIndex={-1} className="flex items-center gap-3 text-2xl font-bold outline-none">
            {page.visual?.icon && (
              <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-3xl">
                {page.visual.icon}
              </span>
            )}
            <span>{page.title}</span>
          </h1>
          <div className="flex flex-col gap-3">
            {page.teachingText
              .split(/\n\s*\n/)
              .map((para) => para.trim())
              .filter(Boolean)
              .map((para, i) => (
                <p key={i} className="text-lg leading-relaxed">
                  {para}
                </p>
              ))}
          </div>

          <LessonVisualBlock visual={page.visual} />

          {page.formula && (
            <div className="rounded-lg bg-brand-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">🧮 Formula</p>
              <p className="font-mono text-lg">{page.formula}</p>
            </div>
          )}
          {page.practicalExample && (
            <div className="rounded-lg border-l-4 border-amber-400 bg-amber-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">🏠 In real life</p>
              <p>{page.practicalExample}</p>
            </div>
          )}
          {page.activity && (
            <div className="rounded-lg border-l-4 border-emerald-500 bg-emerald-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">🧪 Try this</p>
              <p>{page.activity}</p>
            </div>
          )}
          {page.keyPoint && (
            <div className="flex items-start gap-3 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3">
              <span aria-hidden className="text-2xl">💡</span>
              <p className="font-medium">
                <span className="block text-xs font-semibold uppercase tracking-wide text-violet-800">Remember</span>
                {page.keyPoint}
              </p>
            </div>
          )}
        </article>

        <div className="flex justify-between gap-3">
          <button
            type="button"
            onClick={() => setIndex(index - 1)}
            disabled={index === 0}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={markDoneAndContinue}
            className="rounded-lg bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700"
          >
            {isLast ? (completed.has(page.id) ? "Chapter complete ✓" : "Finish chapter") : "Got it, next page"}
          </button>
        </div>
      </main>
    </div>
  );
}
