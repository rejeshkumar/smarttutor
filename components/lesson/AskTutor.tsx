"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { askAboutPage } from "@/app/learn/actions";
import { Icon } from "@/components/ui/Icon";

type Turn = { question: string; answer: string };

const STARTERS = ["Explain this more simply", "Give me an everyday example", "Why does this matter?"];

/**
 * "Didn't get this? Ask" under a lesson page. Opens a panel (a bottom sheet on phones) where
 * the learner asks about the page and the tutor answers from it. The conversation belongs to
 * the page: a new page starts fresh (the parent re-mounts this with the page's key).
 */
export function AskTutor({ studentId, pageId, pageTitle }: { studentId: string; pageId: string; pageTitle: string }) {
  const [open, setOpen] = useState(false);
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
      const result = await askAboutPage({ studentId, pageId, question: q, earlier: turns }).catch(() => ({
        ok: false as const,
        error: "Couldn't reach the tutor. Check your connection and try again.",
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
        className="flex min-h-12 items-center gap-3 self-start rounded-2xl bg-brand-50 px-4 py-2.5 text-left font-semibold text-brand-700 ring-1 ring-brand-100 hover:bg-brand-100"
      >
        <Icon name="help" className="h-5 w-5 shrink-0" />
        <span>
          Didn&apos;t get this? Ask a question
          <span className="block text-xs font-normal text-brand-700/80">The tutor explains this page again, your way</span>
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
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon name="chat" className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="ask-title" className="font-bold">
                  Ask about this page
                </h2>
                <p className="truncate text-xs text-slate-500">{pageTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-slate-100"
              >
                <Icon name="x" />
              </button>
            </header>

            <div className="flex min-h-40 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4" aria-live="polite">
              {turns.length === 0 && !asking && (
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-slate-600">Ask anything about this page. Or start with one of these:</p>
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
                  <div className="max-w-[92%] self-start rounded-2xl rounded-bl-md bg-slate-100 px-3.5 py-2.5 leading-relaxed text-slate-800">
                    {t.answer.split(/\n\s*\n/).map((para, j) => (
                      <p key={j} className="whitespace-pre-line [&+p]:mt-2">
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
              {asking && (
                <div className="flex flex-col gap-2">
                  <p className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-brand-600 px-3.5 py-2 text-white">{asking}</p>
                  <p className="flex items-center gap-2 self-start rounded-2xl bg-slate-100 px-3.5 py-2.5 text-slate-500">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" aria-hidden />
                    Thinking…
                  </p>
                </div>
              )}
              {error && (
                <p role="alert" className="rounded-xl bg-orange-50 px-3 py-2 text-sm text-orange-800">
                  {error}
                </p>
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
                placeholder="Type your question…"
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
