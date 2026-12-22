"use client";
import { useEffect, useState } from "react";
import { Buddy } from "@/components/buddy/Buddy";
import { Icon } from "@/components/ui/Icon";
import { cheer, primeAudio } from "@/lib/look/feedback";
import { STAGES, TARA_LINES, progressAt, shuffled, waitingFun } from "@/lib/papers/waiting-fun";

type Tab = "warmup" | "fact" | "tip";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "warmup", label: "Warm-up" },
  { id: "fact", label: "Fun fact" },
  { id: "tip", label: "Exam tip" },
];

/**
 * What the learner sees while the AI sets their paper (about a minute): a progress tracker, Tara
 * cheering them on, and quick warm-up sums, maths facts and exam tips to tap through. Nothing is
 * saved; it is only there so the wait feels short and gets the brain going.
 */
export function WhileYouWait({ marks, seconds, style = "maths" }: { marks: number; seconds: number; style?: "maths" | "science" }) {
  // Shuffled once per wait, so each paper brings different puzzles. This only renders after a tap,
  // never on the server, so random order can't cause a hydration mismatch.
  const [deck] = useState(() => {
    const fun = waitingFun(style);
    return { warmUps: shuffled(fun.warmUps), facts: shuffled(fun.facts), tips: shuffled(fun.tips), lines: shuffled(TARA_LINES) };
  });
  const [tab, setTab] = useState<Tab>("warmup");
  const [w, setW] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, tried: 0 });
  const [f, setF] = useState(0);
  const [t, setT] = useState(0);
  const [cheering, setCheering] = useState(false);

  // Facts and tips turn over on their own every 10 seconds while their tab is open.
  useEffect(() => {
    if (tab === "warmup") return;
    const id = setInterval(() => (tab === "fact" ? setF((n) => n + 1) : setT((n) => n + 1)), 10000);
    return () => clearInterval(id);
  }, [tab]);

  useEffect(() => {
    if (!cheering) return;
    const id = setTimeout(() => setCheering(false), 2200);
    return () => clearTimeout(id);
  }, [cheering]);

  const warmUp = deck.warmUps[w % deck.warmUps.length];
  const fact = deck.facts[f % deck.facts.length];
  const tip = deck.tips[t % deck.tips.length];
  const stage = STAGES.reduce((at, s, i) => (seconds >= s.from ? i : at), 0);
  const pct = progressAt(seconds);
  const answered = chosen !== null;
  const gotIt = answered && chosen === warmUp.answer;

  const line = cheering
    ? score.right >= 3
      ? `${score.right} right already! Your brain is warmed up.`
      : "Yes! Sharp thinking."
    : deck.lines[Math.floor(seconds / 8) % deck.lines.length];

  function pick(i: number) {
    if (answered) return;
    primeAudio();
    setChosen(i);
    const right = i === warmUp.answer;
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tried: s.tried + 1 }));
    cheer(right ? "right" : "wrong");
    if (right) setCheering(true);
  }

  function next() {
    cheer("tap");
    if (tab === "warmup") {
      setChosen(null);
      setW((n) => n + 1);
    } else if (tab === "fact") setF((n) => n + 1);
    else setT((n) => n + 1);
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="wait-heading">
      <div className="flex flex-col gap-2" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="wait-heading" className="text-lg font-bold">
            Setting your {marks}-mark paper…
          </h2>
          <span className="text-sm font-semibold tabular-nums text-brand-700">{pct}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Paper progress">
          <div className="h-full rounded-full bg-brand-600 transition-[width] duration-1000 ease-out" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-sm font-medium text-slate-700 sm:hidden">
          Step {stage + 1} of {STAGES.length}: {STAGES[stage].label}
        </p>
        <ol className="hidden grid-cols-4 gap-x-3 text-xs sm:grid">
          {STAGES.map((s, i) => (
            <li
              key={s.label}
              className={`flex items-center gap-1.5 ${i < stage ? "text-emerald-700" : i === stage ? "font-semibold text-slate-900" : "text-slate-500"}`}
            >
              {i < stage ? (
                <Icon name="check" className="h-3.5 w-3.5 shrink-0" />
              ) : i === stage ? (
                <span className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-brand-100 border-t-brand-600" aria-hidden />
              ) : (
                <span className="h-3 w-3 shrink-0 rounded-full border-2 border-slate-200" aria-hidden />
              )}
              {s.label}
            </li>
          ))}
        </ol>
      </div>

      <div className="flex items-end gap-2">
        <Buddy mood={cheering ? "cheer" : tab === "warmup" && answered && !gotIt ? "oops" : "think"} className="h-16 w-16 shrink-0" />
        <p key={line} className="st-pop relative mb-2 min-w-0 rounded-2xl rounded-bl-md bg-amber-50 px-3.5 py-2.5 text-[0.95rem] leading-snug text-amber-900 ring-1 ring-amber-200">
          {line}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="While you wait">
          {TABS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              onClick={() => {
                cheer("tap");
                setTab(x.id);
              }}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                tab === x.id ? "bg-brand-600 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-slate-300"
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>

        {tab === "warmup" && (
          <div key={`w${w}`} className="st-pop flex flex-col gap-3" role="tabpanel">
            <div className="flex items-start justify-between gap-3">
              <p className="text-base font-semibold">{warmUp.q}</p>
              {score.tried > 0 && (
                <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-amber-700" aria-label={`${score.right} right out of ${score.tried}`}>
                  <Icon name="star" className="h-4 w-4" />
                  {score.right}/{score.tried}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {warmUp.options.map((o, i) => {
                const state = !answered ? "idle" : i === warmUp.answer ? "right" : i === chosen ? "wrong" : "dim";
                return (
                  <button
                    key={o}
                    type="button"
                    onClick={() => pick(i)}
                    disabled={answered}
                    className={`min-h-12 rounded-xl border-2 px-3 py-2 text-base font-semibold transition ${
                      state === "right"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                        : state === "wrong"
                          ? "border-rose-400 bg-rose-50 text-rose-800"
                          : state === "dim"
                            ? "border-slate-200 bg-white text-slate-500"
                            : "border-slate-200 bg-white hover:border-brand-400"
                    }`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
            {answered && (
              <p className="st-pop text-sm text-slate-700">
                <span className={`font-semibold ${gotIt ? "text-emerald-700" : "text-rose-700"}`}>{gotIt ? "Right! " : "Not quite. "}</span>
                {warmUp.why}
              </p>
            )}
          </div>
        )}
        {tab === "fact" && (
          <p key={`f${f}`} className="st-pop text-base leading-relaxed text-slate-800" role="tabpanel">
            {fact}
          </p>
        )}
        {tab === "tip" && (
          <p key={`t${t}`} className="st-pop text-base leading-relaxed text-slate-800" role="tabpanel">
            {tip}
          </p>
        )}

        {(tab !== "warmup" || answered) && (
          <button type="button" onClick={next} className="flex items-center gap-1 self-end text-sm font-semibold text-brand-700 hover:underline">
            {tab === "warmup" ? "Next puzzle" : tab === "fact" ? "Another fact" : "Another tip"}
            <Icon name="arrowRight" className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="text-center text-xs text-slate-500">Your paper opens by itself when it&apos;s ready. Please keep this page open.</p>
    </section>
  );
}
