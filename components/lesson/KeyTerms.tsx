"use client";
import { useEffect, useId, useRef, useState } from "react";
import { highlightKeyTerms, type KeyTerm } from "@/lib/lesson/key-terms";

/**
 * A lesson page's paragraphs with its key words softly highlighted (once each). Tapping a
 * highlighted word shows its meaning; tapping elsewhere or pressing Escape closes it.
 */
export function HighlightedParagraphs({ paragraphs, terms }: { paragraphs: string[]; terms: KeyTerm[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const parts = highlightKeyTerms(paragraphs, terms);

  useEffect(() => {
    if (!open) return;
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
      {terms.length > 0 && <p className="text-xs text-slate-500">Tap a highlighted word to see what it means.</p>}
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
        className="cursor-pointer rounded-sm border-b-2 border-dotted border-amber-500 bg-[linear-gradient(transparent_55%,#fde68a_55%)] px-0.5 font-semibold text-inherit"
      >
        {text}
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute top-full left-0 z-20 mt-2 block w-64 max-w-[80vw] rounded-xl bg-slate-900 px-4 py-3 text-sm leading-snug font-normal text-slate-50 shadow-xl"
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
