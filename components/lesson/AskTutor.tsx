"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { askAboutPage } from "@/app/learn/actions";
import { Icon } from "@/components/ui/Icon";
import { Buddy } from "@/components/buddy/Buddy";
import { BuddyStylePicker } from "@/components/buddy/BuddyStylePicker";
import { buddyLine } from "@/lib/buddy/lines";
import { BUDDY_NAME, STYLE_LABELS, type BuddyStyle } from "@/lib/buddy/style";

type Turn = { question: string; answer: string };

const STARTERS = ["Explain this more simply", "Give me an everyday example", "Why does this matter?"];

/**
 * "Stuck? Ask Tara" under a lesson page. Opens a panel (a bottom sheet on phones) where the
 * learner asks Tara, the study buddy, about the page and she answers from it, in the learner's
 * chosen style (English, Hinglish or Malayalam mix). The conversation belongs to the page: a
 * new page starts fresh (the parent re-mounts this with the page's key).
 */
export function AskTutor({
  studentId,
  pageId,
  pageTitle,
  style,
  onStyleChange,
}: {
  studentId: string;
  pageId: string;
  pageTitle: string;
  style: BuddyStyle;
  onStyleChange: (style: BuddyStyle) => void;
}) {
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [asking, setAsking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [turns, asking]);

  function ask(question: string) {
    const q = question.trim();
    if (!q || pending) return;
    setError(null);
    setAsking(q);
    setDraft("");
    startTransition(async () => {
      const result = await askAboutPage({ studentId, pageId, question: q, earlier: turns, style }).catch(() => ({
        ok: false as const,
        error: `Couldn't reach ${BUDDY_NAME}. Check your connection and try again.`,
      }));
      setAsking(null);
      if (result.ok) {
        setTurns((prev) => [...prev, { question: q, answer: result.answer }]);
        setLeft(result.left);
      } else {
        setError(result.error);
        setDraft(q);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-12 items-center gap-3 self-start rounded-2xl bg-amber-50 py-2 pr-4 pl-2.5 text-left font-semibold text-amber-950 ring-1 ring-amber-200 hover:bg-amber-100"
      >
        <Buddy mood="wave" className="h-11 w-11" />
        <span>
          Didn&apos;t get this? Ask {BUDDY_NAME}
          <span className="block text-xs font-normal text-amber-900/80">Your study buddy explains this page again, your way</span>
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6" role="presentation">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="ask-title"
            className="relative flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            <header className="flex items-start gap-3 border-b border-slate-100 px-5 pt-4 pb-3">
              <Buddy mood={asking ? "think" : "happy"} className="h-10 w-10" />
              <div className="min-w-0 flex-1">
                <h2 id="ask-title" className="font-bold">
                  Ask {BUDDY_NAME}
                </h2>
                <p className="truncate text-xs text-slate-500">{pageTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setPicking((p) => !p)}
                aria-expanded={picking}
                className="h-10 shrink-0 rounded-xl px-2.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-50"
              >
                {STYLE_LABELS[style].label}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-slate-100"
              >
                <Icon name="x" />
              </button>
            </header>

            {picking && (
              <div className="border-b border-slate-100 bg-amber-50/50 px-5 py-3">
                <BuddyStylePicker
                  studentId={studentId}
                  value={style}
                  onChange={(s) => {
                    onStyleChange(s);
                  }}
                />
              </div>
            )}

            <div className="flex min-h-40 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4" aria-live="polite">
              {turns.length === 0 && !asking && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-end gap-2">
                    <Buddy mood="wave" className="h-9 w-9" />
                    <p className="rounded-2xl rounded-bl-md bg-amber-50 px-3.5 py-2.5 text-amber-950 ring-1 ring-amber-200">
                      {buddyLine("chatWelcome", style)}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600">Or start with one of these:</p>
                  <div className="flex flex-wrap gap-2">
                    {STARTERS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => ask(s)}
                        className="min-h-11 rounded-full border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-brand-300 hover:bg-brand-50"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {turns.map((t, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <p className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-brand-600 px-3.5 py-2 text-white">{t.question}</p>
                  <div className="flex max-w-[94%] items-end gap-2 self-start">
                    <Buddy mood="happy" className="h-8 w-8" />
                    <div className="min-w-0 rounded-2xl rounded-bl-md bg-slate-100 px-3.5 py-2.5 leading-relaxed text-slate-800">
                      {t.answer.split(/\n\s*\n/).map((para, j) => (
                        <p key={j} className="whitespace-pre-line [&+p]:mt-2">
                          {para}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {asking && (
                <div className="flex flex-col gap-2">
                  <p className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-brand-600 px-3.5 py-2 text-white">{asking}</p>
                  <div className="flex items-end gap-2 self-start">
                    <Buddy mood="think" className="h-8 w-8" />
                    <p className="rounded-2xl rounded-bl-md bg-slate-100 px-3.5 py-2.5 text-slate-500">{buddyLine("chatThinking", style)}</p>
                  </div>
                </div>
              )}
              {error && (
                <div role="alert" className="flex items-end gap-2">
                  <Buddy mood={/nap|break/i.test(error) ? "sleepy" : "oops"} className="h-8 w-8" />
                  <p className="rounded-xl bg-orange-50 px-3 py-2 text-sm text-orange-800">{error}</p>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(draft);
              }}
              className="flex items-end gap-2 border-t border-slate-100 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
              <label className="sr-only" htmlFor="ask-input">
                Your question
              </label>
              <textarea
                id="ask-input"
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(draft);
                  }
                }}
                rows={1}
                maxLength={500}
                placeholder={`Ask ${BUDDY_NAME} anything…`}
                className="max-h-32 min-h-12 flex-1 resize-none rounded-2xl border border-slate-300 px-3.5 py-3 text-base outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              />
              <button
                type="submit"
                disabled={pending || draft.trim().length < 2}
                aria-label="Ask"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-40"
              >
                <Icon name="send" />
              </button>
            </form>
            {left !== null && left <= 5 && (
              <p className="px-5 pb-3 text-xs text-slate-500">
                {left === 0 ? "That was your last question for today." : `${left} question${left === 1 ? "" : "s"} left today.`}
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
