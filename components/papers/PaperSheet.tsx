"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { addPaperPhoto, markPaper, paperPhotoLinks, removePaperPhoto } from "@/app/papers/actions";
import { AnswerPhotos, type Photo, type PhotoActions } from "@/components/exam/AnswerPhotos";
import { RichText } from "@/components/papers/RichText";
import { Icon } from "@/components/ui/Icon";
import { clock, secondsLeft } from "@/lib/exam/paper";
import { blueprintFor, generalInstructions, isPaperSize } from "@/lib/papers/blueprint";
import { groupBySection, itemLabel, orKey, type PaperItem, type PaperLayout, type PaperView } from "@/lib/papers/paper";
import { createBrowserSupabase } from "@/lib/supabase/client";

const LETTERS = ["A", "B", "C", "D"];
const SAVE_DELAY_MS = 1500;
const PHOTO_ACTIONS: PhotoActions = { add: addPaperPhoto, remove: removePaperPhoto };

type Props = {
  paperId: string;
  title: string;
  totalMarks: number;
  minutes: number;
  started: boolean;
  /** False for a parent looking at a paper their child sits on their own login. */
  canSit: boolean;
  studentName: string;
  /** Section names and general instructions saved with the paper (older Maths papers have none). */
  layout?: PaperLayout;
  /** Made from the saved question bank: the written answers are marked at home, not by AI. */
  fromBank?: boolean;
};

type Stage = "intro" | "loading" | "paper" | "handing-in" | "marking";

/**
 * Sitting a board-style paper: the intro with the board's general instructions, then the paper
 * in its sections (A to E for Maths; Biology, Chemistry and Physics for Science) with internal
 * choices and case studies. Answers save as the learner writes
 * (and on this device in case the connection drops); the paper is handed in when time is up.
 */
export function PaperSheet({ paperId, title, totalMarks, minutes, started, canSit, studentName, layout, fromBank = false }: Props) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("intro");
  const [paper, setPaper] = useState<PaperView | null>(null);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [photos, setPhotos] = useState<Record<string, Photo[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "offline" | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const pending = useRef<Record<string, number | string>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handedIn = useRef(false);
  const backupKey = `st-paper-${paperId}`;

  const b = isPaperSize(totalMarks) ? blueprintFor(totalMarks) : null;
  const instructions = layout?.instructions ?? (b ? generalInstructions(b) : null);

  async function open() {
    setStage("loading");
    setError(null);
    const { data, error: rpcError } = await createBrowserSupabase().rpc("open_board_style_paper", { p_paper_id: paperId });
    const p = data as PaperView | null;
    if (rpcError || !p) {
      setStage("intro");
      setError("Couldn't open the paper. Check your connection and try again.");
      return;
    }
    if (p.submitted_at) {
      router.refresh();
      return;
    }
    let local: Record<string, number | string> = {};
    try {
      local = JSON.parse(localStorage.getItem(backupKey) ?? "{}");
    } catch {
      local = {};
    }
    setPaper(p);
    setAnswers({ ...p.answers, ...local });
    if (Object.keys(local).length > 0) pending.current = { ...local };
    setNow(Date.now());
    setStage("paper");
    void paperPhotoLinks(paperId).then(setPhotos).catch(() => null);
    window.scrollTo({ top: 0 });
  }

  const flush = useCallback(async () => {
    if (!paper || Object.keys(pending.current).length === 0) return true;
    const batch = pending.current;
    pending.current = {};
    setSaveState("saving");
    const { error: saveError } = await createBrowserSupabase().rpc("save_board_style_answers", { p_paper_id: paper.id, p_answers: batch });
    if (saveError) {
      pending.current = { ...batch, ...pending.current };
      setSaveState("offline");
      return false;
    }
    setSaveState("saved");
    return true;
  }, [paper]);

  function answer(id: string, value: number | string) {
    setAnswers((prev) => {
      const next = { ...prev, [id]: value };
      localStorage.setItem(backupKey, JSON.stringify(next));
      return next;
    });
    pending.current[id] = value;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, typeof value === "number" || id.endsWith("#or") ? 0 : SAVE_DELAY_MS);
  }

  const handIn = useCallback(async () => {
    if (!paper || handedIn.current) return;
    handedIn.current = true;
    setConfirming(false);
    setStage("handing-in");
    if (timer.current) clearTimeout(timer.current);
    const { error: submitError } = await createBrowserSupabase().rpc("submit_board_style_paper", { p_paper_id: paper.id, p_answers: answers });
    if (submitError) {
      handedIn.current = false;
      setStage("paper");
      setError("Couldn't hand in the paper. Your answers are kept on this device; check your connection and try again.");
      return;
    }
    localStorage.removeItem(backupKey);
    if (fromBank) {
      router.refresh();
      return;
    }
    setStage("marking");
    // If marking fails (AI busy), the result page offers to mark again.
    await markPaper(paper.id).catch(() => null);
    router.refresh();
  }, [paper, answers, backupKey, router, fromBank]);

  const left = paper?.started_at ? secondsLeft(paper.started_at, paper.duration_minutes, now) : 0;
  const handInRef = useRef(handIn);
  useEffect(() => {
    handInRef.current = handIn;
  }, [handIn]);
  useEffect(() => {
    if (stage !== "paper" || !paper?.started_at) return;
    const startedAt = paper.started_at;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (secondsLeft(startedAt, paper.duration_minutes, t) === 0) handInRef.current();
    }, 1000);
    return () => clearInterval(id);
  }, [stage, paper]);
  useEffect(() => {
    if (stage !== "paper") return;
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [stage, flush]);

  if (stage === "intro" || stage === "loading") {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <Link href="/papers" className="-my-2.5 flex min-h-11 items-center gap-1 self-start text-sm text-brand-700">
          <Icon name="chevronLeft" className="h-4 w-4" /> All papers
        </Link>
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Board-style paper</p>
          <h1 className="text-2xl font-bold leading-snug">{title}</h1>
        </div>
        <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Stat label="Maximum marks" value={String(totalMarks)} />
            <Stat label="Time allowed" value={minutes >= 120 ? `${minutes / 60} hours` : `${minutes} min`} />
          </div>
          {instructions && (
            <div>
              <p className="text-sm font-semibold">General instructions</p>
              <ol className="mt-1 flex list-decimal flex-col gap-1 pl-5 text-sm text-slate-700">
                {instructions.map((line) => (
                  <li key={line}>{line}</li>
                ))}
                <li>Type your answers, or write them on paper like in the board exam and add a photo.</li>
                {fromBank && <li>After you hand in, mark your written answers step by step with the model answers. A parent can help.</li>}
              </ol>
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-rose-700">
              {error}
            </p>
          )}
          {canSit ? (
            <button
              type="button"
              onClick={open}
              disabled={stage === "loading"}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700 disabled:opacity-60 sm:self-start"
            >
              {stage === "loading" ? "Opening…" : started ? "Continue my paper" : "Start the paper (the clock starts)"}
              <Icon name="arrowRight" className="h-5 w-5" />
            </button>
          ) : (
            <p className="rounded-xl bg-brand-50 p-4 text-sm text-slate-700 ring-1 ring-brand-100">
              {studentName} sits this paper on their own login: it&apos;s waiting on their Board-style papers page. You&apos;ll see the
              marks here once they hand it in.
            </p>
          )}
        </section>
      </main>
    );
  }

  if (!paper) return null;

  if (stage === "handing-in" || stage === "marking") {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 px-6 py-16 text-center" aria-live="polite">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" aria-hidden />
        <h1 className="text-xl font-bold">{stage === "handing-in" ? "Handing in your paper…" : "Marking your answers…"}</h1>
        <p className="text-slate-600">
          {stage === "marking"
            ? "Each written answer is marked step by step against the marking scheme, the way board examiners do. This takes about a minute."
            : "One moment."}
        </p>
      </main>
    );
  }

  const sections = groupBySection({ ...paper, layout });
  const isAnswered = (i: PaperItem) =>
    i.kind === "written" ? String(answers[i.id] ?? "").trim().length > 0 || (photos[i.id]?.length ?? 0) > 0 : typeof answers[i.id] === "number";
  const answered = paper.items.filter(isAnswered).length;
  const lowTime = left <= 300;

  return (
    <>
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <Link
            href="/papers"
            aria-label="Leave the paper (the clock keeps running)"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <Icon name="x" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{paper.title}</p>
            <p className="text-xs text-slate-500">
              {answered} of {paper.items.length} answered
              {saveState === "saving" ? " · saving…" : saveState === "saved" ? " · saved" : saveState === "offline" ? " · not saved, check your connection" : ""}
            </p>
          </div>
          <span
            role="timer"
            aria-label={`${Math.ceil(left / 60)} minutes left`}
            className={`rounded-xl px-3 py-1.5 font-mono text-base font-semibold tabular-nums ${
              lowTime ? "bg-orange-50 text-orange-700 ring-1 ring-orange-300" : "bg-slate-100 text-slate-800"
            }`}
          >
            {clock(left)}
          </span>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-5 pb-32 sm:px-6">
        <header className="flex flex-col gap-1 border-b border-slate-200 pb-4">
          <h1 className="text-xl font-bold leading-snug">{paper.title}</h1>
          <p className="text-sm text-slate-600">
            Maximum marks: {paper.total_marks} · Time: {paper.duration_minutes} minutes · All questions are compulsory.
          </p>
        </header>

        {sections.map((s) => (
          <section key={s.id} className="flex flex-col gap-5" aria-labelledby={`sec-${s.id}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={`sec-${s.id}`} className="text-lg font-bold">
                Section {s.id}
                <span className="ml-2 text-sm font-normal text-slate-500">{s.name}</span>
              </h2>
              <span className="shrink-0 text-sm text-slate-500">{s.marks} marks</span>
            </div>
            {s.blocks.map(({ number, items, case: c }) =>
              c ? (
                <article key={number} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap gap-x-3 gap-y-2 sm:flex-nowrap">
                    <span className="shrink-0 font-semibold text-slate-500">{c.number}.</span>
                    <div className="order-3 min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-0">
                      <p className="font-semibold">{c.title}</p>
                      <RichText text={c.stem} className="mt-1 text-slate-800" />
                    </div>
                    <span className="ml-auto shrink-0 self-start rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">4 marks</span>
                  </div>
                  {items.map((i) => (
                    <Question key={i.id} item={i} {...{ answers, answer, flush, photos, setPhotos, paperId: paper.id }} />
                  ))}
                </article>
              ) : (
                items.map((i) => (
                  <article key={i.id} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                    <Question item={i} {...{ answers, answer, flush, photos, setPhotos, paperId: paper.id }} />
                  </article>
                ))
              ),
            )}
          </section>
        ))}

        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-6">
          {confirming ? (
            <>
              <p className="flex-1 text-sm">
                {answered < paper.items.length
                  ? `${paper.items.length - answered} question${paper.items.length - answered === 1 ? " is" : "s are"} still blank. Hand in anyway?`
                  : "Hand in your paper? You can't change answers after this."}
              </p>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="h-12 rounded-2xl px-4 font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
              >
                Keep writing
              </button>
              <button type="button" onClick={handIn} className="h-12 rounded-2xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700">
                Hand in
              </button>
            </>
          ) : (
            <>
              <p className="flex-1 text-sm text-slate-600">
                {answered} of {paper.items.length} answered
              </p>
              <button type="button" onClick={() => setConfirming(true)} className="h-12 rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700">
                Hand in my paper
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Question({
  item,
  answers,
  answer,
  flush,
  photos,
  setPhotos,
  paperId,
}: {
  item: PaperItem;
  answers: Record<string, number | string>;
  answer: (id: string, value: number | string) => void;
  flush: () => void;
  photos: Record<string, Photo[]>;
  setPhotos: React.Dispatch<React.SetStateAction<Record<string, Photo[]>>>;
  paperId: string;
}) {
  const label = item.part ? `(${item.part})` : `${item.number}.`;
  const choseOr = answers[orKey(item.id)] === "B";
  const marks = (
    <span className="ml-auto shrink-0 self-start rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
      {item.marks} {item.marks === 1 ? "mark" : "marks"}
    </span>
  );
  return (
    <div className="flex flex-col gap-3">
      {/* On a phone the number and marks share a line, so tables and diagrams get the full width. */}
      <div className="flex flex-wrap gap-x-3 gap-y-2 sm:flex-nowrap">
        <span className="shrink-0 font-semibold text-slate-500">{label}</span>
        <div className="order-3 flex min-w-0 basis-full flex-col gap-2 sm:order-none sm:flex-1 sm:basis-0">
          {item.or_prompt ? (
            <>
              <RichText text={item.prompt} lead={<span className="font-semibold">(A)</span>} className={choseOr ? "text-slate-500" : "font-medium"} />
              <p className="text-center text-xs font-bold tracking-widest text-slate-500">OR</p>
              <RichText text={item.or_prompt} lead={<span className="font-semibold">(B)</span>} className={choseOr ? "font-medium" : "text-slate-500"} />
            </>
          ) : (
            <RichText text={item.prompt} className="font-medium" />
          )}
        </div>
        {marks}
      </div>

      {item.kind !== "written" ? (
        <div role="radiogroup" aria-label={`${itemLabel(item)} options`} className="flex flex-col gap-2 sm:pl-7">
          {(item.options ?? []).map((opt, i) => {
            const chosen = answers[item.id] === i;
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={chosen}
                onClick={() => answer(item.id, i)}
                className={`flex min-h-12 items-center gap-3 rounded-xl border-2 px-3 py-2 text-left transition ${
                  chosen ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span
                  aria-hidden
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm font-semibold ${
                    chosen ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {LETTERS[i]}
                </span>
                <span className="flex-1">{opt}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-1.5 sm:pl-7">
          {item.or_prompt && (
            <div role="radiogroup" aria-label={`Which question of ${itemLabel(item)} you are answering`} className="flex gap-2 text-sm">
              {(["A", "B"] as const).map((side) => {
                const on = (side === "B") === choseOr;
                return (
                  <button
                    key={side}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => answer(orKey(item.id), side)}
                    className={`h-10 flex-1 rounded-xl border-2 font-medium ${on ? "border-brand-600 bg-brand-50 text-brand-800" : "border-slate-200 text-slate-600"}`}
                  >
                    I&apos;m answering ({side})
                  </button>
                );
              })}
            </div>
          )}
          <textarea
            aria-label={`Your answer to ${itemLabel(item)}`}
            value={String(answers[item.id] ?? "")}
            onChange={(e) => answer(item.id, e.target.value)}
            onBlur={flush}
            rows={item.marks <= 2 ? 4 : item.marks === 3 ? 6 : 10}
            maxLength={5000}
            placeholder={(photos[item.id]?.length ?? 0) > 0 ? "Anything to add to your photo? (optional)" : "Write your answer with the steps…"}
            className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2.5 leading-relaxed outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          />
          <p className="text-xs text-slate-500">{item.marks >= 4 ? "Show every step: each one earns marks." : "Show the steps, not only the answer."}</p>
          <AnswerPhotos
            attemptId={paperId}
            questionId={item.id}
            number={item.number}
            photos={photos[item.id] ?? []}
            onChange={(list) => setPhotos((prev) => ({ ...prev, [item.id]: list }))}
            actions={PHOTO_ACTIONS}
          />
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-xl font-bold">{value}</span>
    </div>
  );
}
