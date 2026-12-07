"use client";
import { useState, type ReactNode } from "react";

/**
 * Wraps a built-in lesson animation: a caption, a pause/play button (animations also stay
 * still for people who ask their device to reduce motion), and a replay button.
 */
export function AnimationFrame({ title, caption, children }: { title: string; caption: string; children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  return (
    <figure className="flex flex-col gap-2 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">▶ Watch it happen: {title}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="rounded-md border border-sky-300 bg-white px-2 py-1 text-xs font-medium text-sky-900"
          >
            {paused ? "Play" : "Pause"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPaused(false);
              setRun((r) => r + 1);
            }}
            className="rounded-md border border-sky-300 bg-white px-2 py-1 text-xs font-medium text-sky-900"
          >
            Replay
          </button>
        </div>
      </div>
      <div key={run} className={`st-anim mx-auto w-full max-w-xl ${paused ? "st-paused" : ""}`}>
        {children}
      </div>
      <figcaption className="text-sm text-slate-700">{caption}</figcaption>
    </figure>
  );
}
