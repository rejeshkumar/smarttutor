"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Celebration, Confetti } from "@/components/motivation/Celebration";
import { ShareButton } from "@/components/motivation/ShareButton";
import { SoundToggle } from "@/components/look/SoundToggle";
import { Icon } from "@/components/ui/Icon";
import { cheer, primeAudio } from "@/lib/look/feedback";
import { BuddySays } from "@/components/buddy/BuddySays";
import { buddyLine } from "@/lib/buddy/lines";
import type { BuddyStyle } from "@/lib/buddy/style";
import { classLine, type ChallengeView } from "@/lib/motivation/challenge";
import { celebration, type Motivation } from "@/lib/motivation/summary";
import { answerChallenge, startChallenge } from "./actions";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

function Clock({ left, limit }: { left: number; limit: number }) {
  const r = 26;
  const len = 2 * Math.PI * r;
  const urgent = left <= 10;
  return (
    <div className="relative grid h-16 w-16 place-items-center" role="timer" aria-label={`${Math.ceil(left)} seconds left`}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="stroke-slate-200" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          stroke={urgent ? "#e11d48" : "#7c3aed"}
          strokeDasharray={len}
          strokeDashoffset={len * (1 - left / limit)}
          style={{ transition: "stroke-dashoffset .2s linear" }}
        />
      </svg>
      <span className={`text-xl font-bold tabular-nums ${urgent ? "text-rose-600" : "text-slate-900"}`}>{Math.ceil(left)}</span>
    </div>
  );
}

export function ChallengePlayer({
  studentId,
  name,
  initial,
  buddyStyle = "english",
}: {
  studentId: string;
  name: string;
  initial: ChallengeView | null;
  buddyStyle?: BuddyStyle;
}) {
  const [view, setView] = useState<ChallengeView | null>(initial);
  const [motivation, setMotivation] = useState<Motivation | null>(null);
  const [left, setLeft] = useState(initial?.secondsLeft ?? 60);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const deadline = useRef<number | null>(null);
  const sent = useRef(false);

  const playing = view !== null && view.result === null;

  async function begin() {
    setBusy(true);
    setError(null);
    const r = await startChallenge(studentId);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setView(r.view);
    setLeft(r.view.secondsLeft);
  }

  async function answer(option: number | null) {
    if (sent.current) return;
    sent.current = true;
    primeAudio();
    setBusy(true);
    const r = await answerChallenge(studentId, option);
    setBusy(false);
    if (!r.ok) {
      sent.current = false;
      return setError(r.error);
    }
    setView(r.view);
    setMotivation(r.motivation);
    cheer(r.view.result?.correct ? "right" : "wrong");
  }

  // The clock: counts down from the server's start time; at zero the answer goes in empty.
  useEffect(() => {
    if (!playing || !view) return;
    deadline.current = Date.now() + view.secondsLeft * 1000;
    const tick = setInterval(() => {
      const l = Math.max(0, ((deadline.current ?? 0) - Date.now()) / 1000);
      setLeft(l);
      if (l <= 0) {
        clearInterval(tick);
        void answer(null);
      }
    }, 200);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, view?.question.id]);

  if (!view) {
    return (
      <section className="relative flex flex-col items-center gap-5 overflow-hidden rounded-3xl bg-gradient-to-br from-fuchsia-600 via-violet-600 to-indigo-700 px-6 py-10 text-center text-white shadow-xl">
        <span aria-hidden className="grid h-20 w-20 place-items-center rounded-3xl bg-white/20">
          <Icon name="bolt" className="h-12 w-12" />
        </span>
        <h1 className="text-3xl font-extrabold">Daily challenge</h1>
        <p className="max-w-xs text-white">
          One question. 60 seconds. Everyone in your class gets the same one today. Faster right answers earn more XP.
        </p>
        <ul className="flex flex-wrap justify-center gap-2 text-sm">
          <li className="rounded-full bg-white/15 px-3 py-1">Right: 20 XP + speed bonus</li>
          <li className="rounded-full bg-white/15 px-3 py-1">Keeps your streak alive</li>
        </ul>
        <button
          type="button"
          onClick={begin}
          disabled={busy}
          className="min-h-14 w-full max-w-xs rounded-2xl bg-white text-lg font-extrabold text-violet-700 shadow-lg hover:bg-white/90 disabled:opacity-60"
        >
          {busy ? "Getting ready…" : "I'm ready, start!"}
        </button>
        {error && <p className="rounded-xl bg-white/15 px-3 py-2 text-sm">{error}</p>}
      </section>
    );
  }

  const result = view.result;
  const party = result && motivation ? celebration(motivation) : null;
  return (
    <section className="relative flex flex-col gap-5">
      {result?.correct && <Confetti count={28} />}
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-violet-700">Daily challenge</p>
          <p className="truncate text-sm text-slate-600">
            {view.chapter.subject} · Ch {view.chapter.number} {view.chapter.title}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <SoundToggle />
          {playing ? (
            <Clock left={left} limit={view.limitSeconds} />
          ) : (
            <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-semibold text-violet-800">
              {result && result.seconds >= view.limitSeconds ? "Time's up" : `${result?.seconds}s`}
            </span>
          )}
        </div>
      </header>

      <h1 className="text-xl font-semibold leading-snug text-slate-900 sm:text-2xl">{view.question.prompt}</h1>

      <ol className="flex flex-col gap-3">
        {view.question.options.map((opt, i) => {
          const isRight = result && i === result.correctOption;
          const isWrongPick = result && i === result.chosenOption && !result.correct;
          return (
            <li key={i}>
              <button
                type="button"
                disabled={!playing || busy}
                onClick={() => answer(i)}
                className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-medium transition active:scale-[.98] ${
                  isRight
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                    : isWrongPick
                      ? "border-rose-400 bg-rose-50 text-rose-900"
                      : playing
                        ? "border-slate-200 bg-white text-slate-900 hover:border-violet-400 hover:bg-violet-50"
                        : "border-slate-200 bg-white text-slate-500"
                }`}
              >
                <span
                  aria-hidden
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    isRight ? "bg-emerald-500 text-white" : isWrongPick ? "bg-rose-500 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {isRight ? <Icon name="check" className="h-4 w-4" /> : isWrongPick ? <Icon name="x" className="h-4 w-4" /> : LETTERS[i]}
                </span>
                <span>{opt}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {error && <p className="text-rose-700">{error}</p>}

      {result && (
        <div aria-live="polite" className="flex flex-col gap-3 rounded-3xl border border-violet-200 bg-violet-50 p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-2xl font-extrabold text-violet-900">
              {result.correct ? "Nailed it!" : result.chosenOption === null ? "Time's up!" : "Not this time"}
            </p>
            <span className="st-xp-float rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 font-bold text-[#451a03]">
              +{result.xp} XP
            </span>
          </div>
          <BuddySays mood={result.correct ? "cheer" : "oops"} size="h-12 w-12">
            <p>{buddyLine(result.correct ? "challengeRight" : "challengeMissed", buddyStyle)}</p>
          </BuddySays>
          {result.explanation && <p className="text-slate-700">{result.explanation}</p>}
          <p className="text-sm text-violet-800">{classLine(result)}</p>
          {motivation && motivation.streak > 0 && (
            <p className="flex items-center gap-2 font-semibold text-orange-700">
              <Icon name="flame" className="h-5 w-5" /> {motivation.streak}-day streak. Come back tomorrow for a new question.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <ShareButton
              card="kind=challenge"
              text={result.correct ? `I got today's SmartTutor challenge right in ${result.seconds}s. Can you beat me?` : "Try today's SmartTutor 60-second challenge!"}
              label="Challenge a friend"
            />
            <Link
              href="/dashboard"
              className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-violet-600 px-5 font-semibold text-white hover:bg-violet-700"
            >
              Back to Home
            </Link>
          </div>
        </div>
      )}
      {party && (
        <Celebration studentId={studentId} level={motivation!.level} levelUp={party.levelUp} badges={party.badges} />
      )}
      <p className="sr-only">Playing as {name}</p>
    </section>
  );
}
