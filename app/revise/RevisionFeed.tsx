"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Celebration, Confetti } from "@/components/motivation/Celebration";
import { Icon } from "@/components/ui/Icon";
import {
  SESSION_SECONDS,
  cardTheme,
  setLine,
  type CardResult,
  type RevisionCard,
  type RevisionToday,
} from "@/lib/revision/cards";
import { celebration, type Motivation } from "@/lib/motivation/summary";
import { answerCard, moreCards } from "./actions";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

type Answered = { result: CardResult; option: number | null; picked: string | null };

export function RevisionFeed({
  studentId,
  name,
  chapter,
  initialCards,
  initialToday,
}: {
  studentId: string;
  name: string;
  chapter: { id: string; title: string; slug: string } | null;
  initialCards: RevisionCard[];
  initialToday: RevisionToday | null;
}) {
  const [cards, setCards] = useState(initialCards);
  const [answers, setAnswers] = useState<Record<string, Answered>>({});
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [today, setToday] = useState(initialToday);
  const [index, setIndex] = useState(0);
  const [ended, setEnded] = useState(initialCards.length === 0);
  const [elapsed, setElapsed] = useState(0);
  const [goalDismissed, setGoalDismissed] = useState(false);
  const [motivation, setMotivation] = useState<Motivation | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const loading = useRef(false);

  const session = Object.values(answers);
  const sessionRight = session.filter((a) => a.result.correct).length;
  const sessionXp = session.reduce((n, a) => n + a.result.xp, 0);

  // The 5-minute clock runs while the page is on screen.
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") setElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(t);
  }, []);
  const goalShown = elapsed >= SESSION_SECONDS && !goalDismissed && session.length > 0;

  const loadMore = useCallback(async () => {
    if (loading.current || ended) return;
    loading.current = true;
    const r = await moreCards(studentId, chapter?.id ?? null, cards.map((c) => c.key));
    loading.current = false;
    if (!r.ok) return setError(r.error);
    if (r.cards.length === 0) setEnded(true);
    else setCards((cs) => [...cs, ...r.cards.filter((c) => !cs.some((x) => x.key === c.key))]);
  }, [cards, chapter?.id, ended, studentId]);

  function onScroll() {
    const el = scroller.current;
    if (!el) return;
    const i = Math.round(el.scrollTop / el.clientHeight);
    if (i === index) return;
    setIndex(i);
    // Fetch more cards when three are left.
    if (i >= cards.length - 3) void loadMore();
  }

  const go = useCallback((i: number) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ top: Math.max(0, i) * el.clientHeight, behavior: "smooth" });
  }, []);

  async function answer(card: RevisionCard, option: number | null, knew: boolean | null, picked: string | null = null) {
    if (answers[card.key] || pending) return;
    setPending(card.key);
    setError(null);
    const r = await answerCard(studentId, card.key, card.kind, option, knew);
    setPending(null);
    if (!r.ok) return setError(r.error);
    setAnswers((a) => ({ ...a, [card.key]: { result: r.result, option, picked } }));
    if (r.result.today) setToday(r.result.today);
    if (r.motivation && celebration(r.motivation)) setMotivation(r.motivation);
    navigator.vibrate?.(r.result.correct ? 18 : [40, 30, 40]);
  }

  // Keyboard on a laptop: arrows move, 1-4 answer, space flips.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        go(index + 1);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        go(index - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index]);

  const goalPct = Math.min(1, elapsed / SESSION_SECONDS);
  const minutesLeft = Math.max(0, Math.ceil((SESSION_SECONDS - elapsed) / 60));
  const back = chapter ? `/learn/${chapter.slug}` : "/dashboard";
  const party = motivation ? celebration(motivation) : null;

  return (
    <div className="fixed inset-0 bg-slate-950">
      <div className="relative mx-auto h-full w-full max-w-md overflow-hidden sm:my-0 sm:border-x sm:border-white/10">
        {/* Top bar over the cards */}
        <header className="absolute inset-x-0 top-0 z-20 flex items-center gap-3 bg-gradient-to-b from-black/45 to-transparent px-4 pb-6 pt-[max(env(safe-area-inset-top),0.75rem)] text-white">
          <Link
            href={back}
            aria-label="Close quick revision"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur hover:bg-white/25"
          >
            <Icon name="x" className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{chapter ? `Revise: ${chapter.title}` : "Quick revision"}</p>
            <div
              className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/25"
              role="progressbar"
              aria-label="5-minute goal"
              aria-valuenow={Math.round(goalPct * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-full bg-amber-300 transition-[width] duration-1000" style={{ width: `${goalPct * 100}%` }} />
            </div>
            <p className="mt-1 text-xs text-white/90">
              {goalPct >= 1 ? "5-minute goal done!" : `${minutesLeft} min to your 5-minute goal`}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1.5 text-sm font-bold text-[#451a03] shadow">
            +{sessionXp} XP
          </span>
        </header>

        <div
          ref={scroller}
          onScroll={onScroll}
          className="h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card, i) => (
            <section
              key={card.key}
              aria-label={`Card ${i + 1}`}
              className={`relative flex h-full snap-start snap-always flex-col bg-gradient-to-br ${cardTheme(card.chapter.subject, card.kind)} px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-24 text-white`}
            >
              {Math.abs(i - index) <= 2 && (
                <CardBody
                  card={card}
                  answered={answers[card.key] ?? null}
                  pending={pending === card.key}
                  active={i === index}
                  onAnswer={(o, k, p) => answer(card, o, k, p)}
                  onNext={() => go(i + 1)}
                />
              )}
            </section>
          ))}
          <section className="flex h-full snap-start snap-always flex-col items-center justify-center gap-5 bg-gradient-to-br from-slate-800 to-slate-950 px-6 text-center text-white">
            {ended ? (
              <>
                <span aria-hidden className="grid h-20 w-20 place-items-center rounded-3xl bg-emerald-400/20 text-emerald-300">
                  <Icon name="trophy" className="h-11 w-11" />
                </span>
                <h2 className="text-2xl font-extrabold">
                  {cards.length === 0 ? "Nothing to revise yet" : "You've revised everything for now"}
                </h2>
                <p className="max-w-xs text-white">
                  {cards.length === 0
                    ? "Open a chapter and read a few pages first. Its key words and questions will show up here."
                    : `${setLine(sessionRight, session.length)} Cards you missed come back in 10 minutes, the rest tomorrow.`}
                </p>
                <Link href={back} className="min-h-12 rounded-2xl bg-white px-6 py-3 font-bold text-slate-900 hover:bg-white/90">
                  {chapter ? "Back to the chapter" : "Back to Home"}
                </Link>
              </>
            ) : (
              <p className="text-white/90">Shuffling more cards…</p>
            )}
          </section>
        </div>

        {error && (
          <p role="alert" className="absolute inset-x-4 bottom-24 z-30 rounded-2xl bg-rose-600 px-4 py-3 text-center text-sm font-semibold text-white shadow-lg">
            {error}
          </p>
        )}

        {goalShown && (
          <GoalDone
            right={sessionRight}
            total={session.length}
            xp={sessionXp}
            today={today}
            back={back}
            onKeepGoing={() => setGoalDismissed(true)}
          />
        )}
        {party && motivation && (
          <Celebration studentId={studentId} level={motivation.level} levelUp={party.levelUp} badges={party.badges} />
        )}
        <p className="sr-only">Revising as {name}</p>
      </div>
    </div>
  );
}

function CardBody({
  card,
  answered,
  pending,
  active,
  onAnswer,
  onNext,
}: {
  card: RevisionCard;
  answered: Answered | null;
  pending: boolean;
  active: boolean;
  onAnswer: (option: number | null, knew: boolean | null, picked?: string | null) => void;
  onNext: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const label = card.kind === "question" ? "Quick question" : card.kind === "flash" ? "Flashcard" : "Pick the word";
  const result = answered?.result ?? null;

  // Number keys answer the card on screen; space flips a flashcard.
  useEffect(() => {
    if (!active) return;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      const n = Number(e.key) - 1;
      if (card.kind === "question" && n >= 0 && n < card.options.length) onAnswer(n, null);
      if (card.kind === "word" && n >= 0 && n < card.choices.length) onAnswer(null, card.choices[n] === card.term, card.choices[n]);
      if (card.kind === "flash" && e.key === " ") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, card, onAnswer]);

  return (
    <>
      {result?.correct && active && <Confetti count={18} />}
      <div className="flex items-center gap-2 text-xs font-semibold">
        <span className="rounded-full bg-black/25 px-2.5 py-1 uppercase tracking-wide">{label}</span>
        {card.missedBefore && !result && <span className="rounded-full bg-black/20 px-2.5 py-1">Try again</span>}
        <span className="ml-auto truncate text-white">
          {card.chapter.subject} · Ch {card.chapter.number}
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-5 py-4">
        {card.kind === "question" && (
          <>
            <h2 className="text-2xl font-bold leading-snug [text-wrap:pretty]">{card.prompt}</h2>
            <ol className="flex flex-col gap-2.5">
              {card.options.map((opt, i) => {
                const right = result && i === result.correctOption;
                const wrongPick = result && i === answered?.option && !result.correct;
                return (
                  <li key={i}>
                    <button
                      type="button"
                      disabled={!!result || pending}
                      onClick={() => onAnswer(i, null)}
                      className={`flex min-h-13 w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-base font-semibold backdrop-blur transition active:scale-[.98] ${
                        right
                          ? "bg-emerald-400 text-emerald-950"
                          : wrongPick
                            ? "bg-rose-500 text-white"
                            : result
                              ? "bg-black/10 text-white/80"
                              : pending && answered === null
                                ? "bg-black/20"
                                : "bg-black/25 hover:bg-black/35"
                      }`}
                    >
                      <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-black/15 text-sm">
                        {right ? <Icon name="check" className="h-4 w-4" /> : wrongPick ? <Icon name="x" className="h-4 w-4" /> : LETTERS[i]}
                      </span>
                      <span>{opt}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </>
        )}

        {card.kind === "flash" && (
          <>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? `${card.term}: ${card.meaning}. Tap to flip back` : `${card.term}. Tap to see the meaning`}
              className="st-flip relative h-72 w-full [perspective:1200px]"
            >
              <span
                className={`absolute inset-0 transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${
                  flipped ? "[transform:rotateY(180deg)]" : ""
                }`}
              >
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-3xl bg-white/95 p-6 text-slate-900 shadow-2xl [backface-visibility:hidden]">
                  <span className="text-3xl font-extrabold [text-wrap:balance]">{card.term}</span>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-orange-600">
                    <Icon name="repeat" className="h-4 w-4" /> Tap to see what it means
                  </span>
                </span>
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-y-auto rounded-3xl bg-[#0f172a] p-6 text-white shadow-2xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <span className="text-sm font-bold uppercase tracking-wide text-amber-300">{card.term}</span>
                  <span className="text-xl font-semibold leading-snug [text-wrap:pretty]">{card.meaning}</span>
                </span>
              </span>
            </button>
            {!result && (
              <div className={`grid grid-cols-2 gap-3 transition-opacity ${flipped ? "opacity-100" : "pointer-events-none opacity-0"}`}>
                <button
                  type="button"
                  disabled={pending || !flipped}
                  onClick={() => onAnswer(null, false)}
                  className="min-h-13 rounded-2xl bg-black/25 px-3 font-bold hover:bg-black/35"
                >
                  Still learning
                </button>
                <button
                  type="button"
                  disabled={pending || !flipped}
                  onClick={() => onAnswer(null, true)}
                  className="min-h-13 rounded-2xl bg-white px-3 font-bold text-orange-700 hover:bg-white/90"
                >
                  Knew it!
                </button>
              </div>
            )}
          </>
        )}

        {card.kind === "word" && (
          <>
            <p className="text-sm font-semibold uppercase tracking-wide text-white">Which word means…</p>
            <h2 className="text-2xl font-bold leading-snug [text-wrap:pretty]">&ldquo;{card.meaning}&rdquo;</h2>
            <div className="flex flex-col gap-2.5">
              {card.choices.map((w, i) => {
                const right = result && w === card.term;
                const wrongPick = result && w === answered?.picked && !result.correct;
                return (
                  <button
                    key={w}
                    type="button"
                    disabled={!!result || pending}
                    onClick={() => onAnswer(null, w === card.term, w)}
                    className={`flex min-h-13 items-center gap-3 rounded-2xl px-4 py-3 text-left text-lg font-bold transition active:scale-[.98] ${
                      right ? "bg-emerald-400 text-emerald-950" : wrongPick ? "bg-rose-500" : result ? "bg-black/10 text-white/80" : "bg-black/25 hover:bg-black/35"
                    }`}
                  >
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-black/15 text-sm">
                      {right ? <Icon name="check" className="h-4 w-4" /> : wrongPick ? <Icon name="x" className="h-4 w-4" /> : LETTERS[i]}
                    </span>
                    {w}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {result && (
        <div aria-live="polite" className="st-pop flex flex-col gap-3">
          <div className="flex items-start gap-3 rounded-2xl bg-black/25 p-4 backdrop-blur">
            <div className="min-w-0 flex-1">
              <p className="text-lg font-extrabold">
                {card.kind === "flash" ? (result.correct ? "Nice, you know it!" : "It'll come back soon.") : result.correct ? "Correct!" : "Not quite"}
              </p>
              {result.explanation && <p className="mt-1 line-clamp-4 text-sm text-white">{result.explanation}</p>}
              {!result.correct && card.chapter.slug && (
                <Link href={`/learn/${card.chapter.slug}`} className="mt-2 inline-block text-sm font-semibold underline underline-offset-2">
                  Read the chapter again
                </Link>
              )}
            </div>
            {result.xp > 0 && (
              <span className="st-xp-float shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 text-sm font-bold text-[#451a03]">
                +{result.xp} XP
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onNext}
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white/90 font-bold text-[#0f172a] hover:bg-white"
          >
            <span className="st-nudge-up" aria-hidden>
              <Icon name="chevronRight" className="h-5 w-5 -rotate-90" />
            </span>
            Swipe up for the next one
          </button>
        </div>
      )}
      {!result && card.kind !== "flash" && (
        <p className="text-center text-xs text-white/90">
          <span className="[@media(pointer:fine)]:hidden">Tap an answer, or swipe up to skip</span>
          <span className="hidden [@media(pointer:fine)]:inline">Click an answer (or press 1-4), or press ↓ to skip</span>
        </p>
      )}
    </>
  );
}

function GoalDone({
  right,
  total,
  xp,
  today,
  back,
  onKeepGoing,
}: {
  right: number;
  total: number;
  xp: number;
  today: RevisionToday | null;
  back: string;
  onKeepGoing: () => void;
}) {
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="goal-title" className="absolute inset-0 z-40 grid place-items-center bg-black/60 p-5 backdrop-blur-sm">
      <div className="st-burst relative flex w-full max-w-sm flex-col items-center gap-4 overflow-hidden rounded-3xl bg-white p-6 text-center text-slate-900 shadow-2xl">
        <Confetti count={30} />
        <span aria-hidden className="grid h-16 w-16 place-items-center rounded-2xl bg-amber-100 text-amber-600">
          <Icon name="trophy" className="h-9 w-9" />
        </span>
        <h2 id="goal-title" className="text-2xl font-extrabold">
          5 minutes done!
        </h2>
        <p className="text-slate-600">{setLine(right, total)}</p>
        <div className="grid w-full grid-cols-2 gap-3">
          <div className="rounded-2xl bg-orange-50 p-3">
            <p className="text-2xl font-extrabold text-orange-600">+{xp}</p>
            <p className="text-xs font-semibold text-orange-800">XP this session</p>
          </div>
          <div className="rounded-2xl bg-teal-50 p-3">
            <p className="text-2xl font-extrabold text-teal-700">{today?.cards ?? total}</p>
            <p className="text-xs font-semibold text-teal-800">cards today</p>
          </div>
        </div>
        {today && today.xp >= today.xpCap && (
          <p className="text-sm text-slate-500">You&apos;ve earned today&apos;s {today.xpCap} revision XP. Keep going for practice.</p>
        )}
        <div className="flex w-full flex-col gap-2">
          <button type="button" onClick={onKeepGoing} className="min-h-12 rounded-2xl bg-violet-600 font-bold text-white hover:bg-violet-700">
            Keep going
          </button>
          <Link href={back} className="flex min-h-12 items-center justify-center rounded-2xl border border-slate-300 font-semibold hover:bg-slate-50">
            I&apos;m done for now
          </Link>
        </div>
      </div>
    </div>
  );
}
