"use client";
import { useEffect, useRef, useState } from "react";
import type { Diagram, LessonVisual } from "@/lib/lesson/visual";
import { ANIMATION_COMPONENTS } from "./animations";
import { Icon } from "@/components/ui/Icon";

/** A lesson page's animation and diagram, drawn in the app's own style from stored data. */
export function LessonVisualBlock({ visual, part }: { visual: LessonVisual | null; part?: "animation" | "diagram" }) {
  if (!visual) return null;
  const Animation = visual.animation ? ANIMATION_COMPONENTS[visual.animation] : null;
  return (
    <>
      {Animation && part !== "diagram" && <Animation />}
      {visual.diagram && part !== "animation" && <DiagramView diagram={visual.diagram} />}
    </>
  );
}

const ACCENTS = ["bg-sky-100 text-sky-900", "bg-amber-100 text-amber-900", "bg-emerald-100 text-emerald-900", "bg-rose-100 text-rose-900", "bg-violet-100 text-violet-900", "bg-lime-100 text-lime-900", "bg-orange-100 text-orange-900", "bg-teal-100 text-teal-900"];

/** How long each step stays highlighted, and how many times a process plays before it rests. */
const STEP_MS = 1600;
const LOOPS = 2;

/**
 * Walks through a process's steps one at a time (highlighting each), twice, then rests with every
 * step shown. Stays still for people who ask their device to reduce motion.
 */
function useWalkthrough(count: number, enabled: boolean) {
  const ref = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);
  const [seen, setSeen] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  // Start the first time the diagram is on screen, not while the learner is still reading above it.
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);
  useEffect(() => {
    if (!enabled || !seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tick = 0;
    const first = window.setTimeout(() => setActive(0), 0);
    const timer = window.setInterval(() => {
      tick += 1;
      if (tick >= count * LOOPS) {
        window.clearInterval(timer);
        setActive(null);
      } else setActive(tick % count);
    }, STEP_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [count, enabled, seen, run]);
  return {
    ref,
    active,
    playing: active !== null,
    replay: () => {
      setSeen(true);
      setRun((r) => r + 1);
    },
  };
}

export function DiagramView({ diagram }: { diagram: Diagram }) {
  const process = diagram.kind === "steps" || diagram.kind === "cycle";
  const { ref, active, playing, replay } = useWalkthrough(diagram.items.length, process);
  return (
    <figure ref={ref} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <figcaption className="text-xs font-semibold uppercase tracking-wide text-slate-600"><Icon name="chart" className="mr-1.5 inline h-4 w-4 -translate-y-px" />{diagram.title}</figcaption>
        {process && (
          <button
            type="button"
            onClick={replay}
            disabled={playing}
            className="shrink-0 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 disabled:opacity-50"
          >
            {playing ? "Playing…" : "▶ Play steps"}
          </button>
        )}
      </div>
      {diagram.kind === "steps" && <Steps diagram={diagram} active={active} />}
      {diagram.kind === "cycle" && <Cycle diagram={diagram} active={active} />}
      {diagram.kind === "compare" && <Compare diagram={diagram} />}
      {(diagram.kind === "facts" || diagram.kind === "labels") && <Cards diagram={diagram} labels={diagram.kind === "labels"} />}
    </figure>
  );
}

type ItemProps = { item: Diagram["items"][number]; index: number; numbered?: boolean; active?: number | null };

function Item({ item, index, numbered, active }: ItemProps) {
  const focus = active === undefined || active === null ? "" : active === index ? "st-lit" : "opacity-45";
  return (
    <div
      className={`st-pop flex h-full flex-col gap-1 rounded-lg p-3 transition duration-500 ${ACCENTS[index % ACCENTS.length]} ${focus}`}
      style={{ animationDelay: `${index * 120}ms` }}
    >
      <div className="flex items-center gap-2">
        {numbered && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/80 text-xs font-semibold">
            {index + 1}
          </span>
        )}
        {item.emoji && (
          <span aria-hidden className="text-2xl">
            {item.emoji}
          </span>
        )}
      </div>
      <p className="font-semibold leading-snug">{item.label}</p>
      {item.detail && <p className="text-sm leading-snug">{item.detail}</p>}
    </div>
  );
}

function Steps({ diagram, active }: { diagram: Diagram; active: number | null }) {
  return (
    <ol className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
      {diagram.items.map((item, i) => (
        <li key={i} className="flex flex-col items-center gap-2 md:flex-1 md:flex-row">
          <div className="w-full">
            <Item item={item} index={i} numbered active={active} />
          </div>
          {i < diagram.items.length - 1 && (
            <span aria-hidden className={`text-2xl transition-colors duration-500 ${active === i ? "text-brand-600" : "text-slate-400"}`}>
              <span className="md:hidden">↓</span>
              <span className="hidden md:inline">→</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

function Cycle({ diagram, active }: { diagram: Diagram; active: number | null }) {
  return (
    <div className="flex flex-col gap-2">
      <ol className="grid gap-2 sm:grid-cols-2">
        {diagram.items.map((item, i) => (
          <li key={i} className="relative">
            <Item item={item} index={i} numbered active={active} />
          </li>
        ))}
      </ol>
      <p className="text-center text-sm text-slate-600" aria-label="Then it starts again">
        <Icon name="repeat" className="mr-1 inline h-4 w-4" />After step {diagram.items.length}, it goes back to step 1 and repeats.
      </p>
    </div>
  );
}

function Compare({ diagram }: { diagram: Diagram }) {
  const [a, b] = diagram.columns ?? ["", ""];
  return (
    <table className="w-full border-separate border-spacing-1 text-sm">
      <thead>
        <tr>
          <th scope="col" className="rounded-md bg-sky-200 px-3 py-2 text-left text-sky-950">{a}</th>
          <th scope="col" className="rounded-md bg-amber-200 px-3 py-2 text-left text-amber-950">{b}</th>
        </tr>
      </thead>
      <tbody>
        {diagram.items.map((item, i) => (
          <tr key={i} className="st-pop" style={{ animationDelay: `${i * 120}ms` }}>
            <td className="rounded-md bg-sky-50 px-3 py-2 align-top">
              {item.emoji && <span aria-hidden className="mr-1">{item.emoji}</span>}
              {item.label}
            </td>
            <td className="rounded-md bg-amber-50 px-3 py-2 align-top">{item.detail}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Cards({ diagram, labels }: { diagram: Diagram; labels: boolean }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {diagram.items.map((item, i) => (
        <li key={i} className={labels ? "border-l-4 border-slate-400 pl-1" : ""}>
          <Item item={item} index={i} />
        </li>
      ))}
    </ul>
  );
}
