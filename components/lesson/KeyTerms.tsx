"use client";
import { useEffect, useId, useRef, useState } from "react";
import { highlightKeyTerms, type KeyTerm } from "@/lib/lesson/key-terms";

const HINT_KEY = "st_key_word_hint_seen";

/**
 * A lesson page's paragraphs with its key words softly highlighted (once each). Tapping a
 * highlighted word shows its meaning: a popover on larger screens, a bottom sheet on phones so the
 * sentence being read stays visible. Tapping elsewhere, "Got it" or Escape closes it.
 */
export function HighlightedParagraphs({
  paragraphs,
  terms,
  alsoIn,
  sectionCode,
}: {
  paragraphs: string[];
  terms: KeyTerm[];
  /** Section codes that use each key word (lower-case key), for "Also in". */
  alsoIn?: Map<string, string[]>;
  sectionCode?: string;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const parts = highlightKeyTerms(paragraphs, terms);
  const openTerm = terms.find((t) => t.term === open) ?? null;

  // The "tap a highlighted word" hint shows until the learner has opened one word, then never again.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
      setShowHint(localStorage.getItem(HINT_KEY) !== "1");
    } catch {
      setShowHint(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {
      // private mode: the hint just keeps showing
    }
    function onDown(e: PointerEvent) {
      if (!(e.target as HTMLElement).closest("[data-key-term]")) setOpen(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(null);
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const others = openTerm ? (alsoIn?.get(openTerm.term.toLowerCase()) ?? []).filter((c) => c !== sectionCode) : [];

  return (
    <div ref={rootRef} className="flex max-w-[70ch] flex-col gap-4">
      {parts.map((para, i) => (
        <p key={i} className="text-base leading-7 text-slate-800 sm:text-lg sm:leading-8">
          {para.map((part, j) =>
            typeof part === "string" ? (
              part
            ) : (
              <KeyWord
                key={j}
                text={part.text}
                term={part.term}
                open={open === part.term.term}
                onToggle={() => setOpen((o) => (o === part.term.term ? null : part.term.term))}
              />
            ),
          )}
        </p>
      ))}
      {terms.length > 0 && showHint && <p className="text-xs text-slate-500">Tap a highlighted word to see what it means.</p>}

      {/* Phones: the meaning rises from the bottom, within thumb reach. */}
      {openTerm && (
        <>
          <div aria-hidden className="fixed inset-0 z-40 bg-slate-900/40 sm:hidden" />
          <div
            data-key-term
            role="dialog"
            aria-label={`Meaning of ${openTerm.term}`}
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-white px-5 pt-3 pb-6 shadow-2xl sm:hidden"
          >
            <div aria-hidden className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200" />
            <p className="text-2xl font-bold">
              <span className="bg-[linear-gradient(transparent_60%,var(--st-highlight,#fde68a)_60%)]">{openTerm.term}</span>
            </p>
            <p className="mt-2 text-lg text-slate-800">{openTerm.meaning}</p>
            {others.length > 0 && (
              <p className="mt-3 flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
                Also in
                {others.map((c) => (
                  <span key={c} className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                    {c}
                  </span>
                ))}
              </p>
            )}
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="mt-5 h-12 w-full rounded-2xl bg-brand-600 font-semibold text-white"
            >
              Got it
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function KeyWord({ text, term, open, onToggle }: { text: string; term: KeyTerm; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <span className="relative" data-key-term>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        className={`cursor-pointer rounded-sm border-b-2 border-dotted border-amber-500 px-0.5 font-semibold text-inherit ${
          open ? "relative z-50 bg-amber-200 sm:z-auto" : "bg-[linear-gradient(transparent_55%,var(--st-highlight,#fde68a)_55%)]"
        }`}
      >
        {text}
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute top-full left-0 z-20 mt-2 hidden w-64 max-w-[80vw] rounded-xl bg-slate-900 px-4 py-3 text-sm leading-snug font-normal text-slate-50 shadow-xl sm:block"
        >
          <span className="block font-semibold text-amber-200">{term.term}</span>
          {term.meaning}
        </span>
      )}
    </span>
  );
}

/** Every key word of the chapter, A to Z, for revision. */
export function KeyWordsList({ chapterNumber, terms }: { chapterNumber: number; terms: KeyTerm[] }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-sm text-slate-500">
        Chapter {chapterNumber} · {terms.length} key words
      </p>
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
        Key words to remember
      </h1>
      <dl className="mt-2 flex flex-col divide-y divide-slate-100">
        {terms.map((t) => (
          <div key={t.term} className="py-3">
            <dt className="font-semibold">{t.term}</dt>
            <dd className="text-slate-700">{t.meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
