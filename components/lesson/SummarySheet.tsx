"use client";
import Link from "next/link";
import { useState } from "react";
import { boldParts, type SummaryColor, type SummaryPanel, type SummarySheet as Sheet } from "@/lib/lesson/summary";
import type { Diagram } from "@/lib/lesson/visual";
import { ANIMATION_COMPONENTS } from "./animations";

/**
 * A chapter's one-page summary sheet. Panels flow in columns (one on a phone, up to three on a
 * wide screen, three on a landscape printout) and never split across columns or pages.
 * Colours are Tailwind families the app's dark mode remaps, so the sheet reads well at night.
 */

const TONE: Record<SummaryColor, { panel: string; title: string; badge: string; chip: string; strong: string; head: string }> = {
  blue: { panel: "bg-sky-50", title: "text-sky-800", badge: "bg-sky-600", chip: "text-sky-900", strong: "bg-sky-600 text-white", head: "bg-sky-100 text-sky-900" },
  teal: { panel: "bg-teal-50", title: "text-teal-800", badge: "bg-teal-600", chip: "text-teal-900", strong: "bg-teal-600 text-white", head: "bg-teal-100 text-teal-900" },
  violet: { panel: "bg-violet-50", title: "text-violet-800", badge: "bg-violet-600", chip: "text-violet-900", strong: "bg-violet-600 text-white", head: "bg-violet-100 text-violet-900" },
  pink: { panel: "bg-rose-50", title: "text-rose-800", badge: "bg-rose-600", chip: "text-rose-900", strong: "bg-rose-600 text-white", head: "bg-rose-100 text-rose-900" },
  orange: { panel: "bg-orange-50", title: "text-orange-800", badge: "bg-orange-600", chip: "text-orange-900", strong: "bg-orange-600 text-white", head: "bg-orange-100 text-orange-900" },
  green: { panel: "bg-emerald-50", title: "text-emerald-800", badge: "bg-emerald-600", chip: "text-emerald-900", strong: "bg-emerald-600 text-white", head: "bg-emerald-100 text-emerald-900" },
  slate: { panel: "bg-slate-100", title: "text-slate-800", badge: "bg-slate-600", chip: "text-slate-900", strong: "bg-slate-600 text-white", head: "bg-slate-200 text-slate-900" },
};

function Rich({ text }: { text: string }) {
  return (
    <>
      {boldParts(text).map((p, i) => (p.bold ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>))}
    </>
  );
}

export function SummarySheet({
  sheet,
  chapterSlug,
  sectionCodes = [],
}: {
  sheet: Sheet;
  /** Panels for a known section link to it in the lesson. */
  chapterSlug?: string;
  sectionCodes?: string[];
}) {
  const known = new Set(sectionCodes);
  return (
    <div className="flex flex-col gap-4">
      {sheet.intro && <p className="text-slate-600">{sheet.intro}</p>}
      <div className="summary-columns gap-4 sm:columns-2 xl:columns-3">
        {sheet.panels.map((panel, i) => (
          <Panel
            key={i}
            panel={panel}
            number={i + 1}
            href={chapterSlug && panel.sectionCode && known.has(panel.sectionCode) ? `/learn/${chapterSlug}?section=${encodeURIComponent(panel.sectionCode)}` : null}
          />
        ))}
        {sheet.formulas.length > 0 && (
          <section className="summary-panel mb-4 flex break-inside-avoid flex-col gap-2 rounded-2xl bg-amber-50 p-4">
            <h2 className="text-base font-bold text-amber-900">Formula card</h2>
            <table className="w-full overflow-hidden rounded-lg bg-white text-sm">
              <thead>
                <tr className="bg-amber-100 text-left text-amber-900">
                  <th scope="col" className="w-1/2 px-2 py-1.5">Formula</th>
                  <th scope="col" className="px-2 py-1.5">Use it for</th>
                </tr>
              </thead>
              <tbody>
                {sheet.formulas.map((f, i) => (
                  <tr key={i} className="border-t border-amber-100 align-top">
                    <th scope="row" className="px-2 py-1.5 text-left font-semibold">{f.formula}</th>
                    <td className="px-2 py-1.5">{f.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
      {sheet.traps.length > 0 && (
        <aside className="summary-panel grid break-inside-avoid gap-4 rounded-2xl bg-[#0f172a] p-4 text-[#f8fafc] sm:grid-cols-3">
          {sheet.traps.map((t, i) => (
            <div key={i} className="flex flex-col gap-1">
              <p className="text-xs font-bold tracking-wide text-[#fcd34d]">{t.kind === "asked" ? "OFTEN ASKED" : "EXAM TRAP"}</p>
              <p className="text-sm leading-snug">
                <Rich text={t.text} />
              </p>
            </div>
          ))}
        </aside>
      )}
    </div>
  );
}

function Panel({ panel, number, href }: { panel: SummaryPanel; number: number; href: string | null }) {
  const tone = TONE[panel.color];
  return (
    <section className={`summary-panel mb-4 flex break-inside-avoid flex-col gap-2.5 rounded-2xl p-4 ${tone.panel}`}>
      <h2 className={`flex items-center gap-2 text-base font-bold leading-snug ${tone.title}`}>
        <span aria-hidden className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs text-white ${tone.badge}`}>
          {number}
        </span>
        {panel.title}
      </h2>
      {panel.formula && (
        <p className={`rounded-xl border-2 bg-white px-3 py-2 text-center text-xl font-bold ${tone.title} border-current`}>{panel.formula}</p>
      )}
      {panel.points.length > 0 && (
        <ul className="flex flex-col gap-1.5 text-sm leading-snug text-slate-800">
          {panel.points.map((p, i) => (
            <li key={i} className="flex gap-2">
              <span aria-hidden className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${tone.badge}`} />
              <span>
                <Rich text={p} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {panel.diagram && <MiniDiagram diagram={panel.diagram} tone={tone} />}
      {panel.table && (
        <table className="w-full overflow-hidden rounded-lg bg-white text-sm">
          <thead>
            <tr className={`text-left ${tone.head}`}>
              {panel.table.columns.map((c, i) => (
                <th key={i} scope="col" className="px-2 py-1.5">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {panel.table.rows.map((row, r) => (
              <tr key={r} className="border-t border-slate-100 align-top">
                {row.map((cell, c) =>
                  c === 0 ? (
                    <th key={c} scope="row" className="px-2 py-1.5 text-left font-semibold">{cell}</th>
                  ) : (
                    <td key={c} className="px-2 py-1.5">{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {(panel.animation || href) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 print:hidden">
          {panel.animation && <AnimationToggle animation={panel.animation} className={tone.title} />}
          {href && (
            <Link href={href} className={`text-xs font-semibold underline-offset-2 hover:underline ${tone.title}`}>
              Open the lesson {panel.sectionCode} →
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

function AnimationToggle({ animation, className }: { animation: NonNullable<SummaryPanel["animation"]>; className: string }) {
  const [open, setOpen] = useState(false);
  const Animation = ANIMATION_COMPONENTS[animation];
  if (!Animation) return null;
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`min-h-9 text-xs font-semibold ${className}`}
      >
        {open ? "■ Hide animation" : "▶ Play animation"}
      </button>
      {open && (
        <div className="basis-full">
          <Animation />
        </div>
      )}
    </>
  );
}

type Tone = (typeof TONE)[SummaryColor];

/** The app's diagram kinds, drawn small enough for a panel. */
function MiniDiagram({ diagram, tone }: { diagram: Diagram; tone: Tone }) {
  if (diagram.kind === "steps" || diagram.kind === "cycle") {
    return (
      <figure className="flex flex-col gap-1.5">
        <figcaption className="sr-only">{diagram.title}</figcaption>
        <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          {diagram.items.map((item, i) => (
            <li key={i} className="flex items-center gap-1.5">
              <span className={`rounded-lg px-2 py-1 ${i === 0 ? tone.strong : `bg-white ${tone.chip}`}`}>
                {item.emoji && <span aria-hidden className="mr-1">{item.emoji}</span>}
                {item.label}
              </span>
              {i < diagram.items.length - 1 && <span aria-hidden className={tone.title}>→</span>}
            </li>
          ))}
          {diagram.kind === "cycle" && (
            <li aria-label="and back to the start" className={tone.title}>
              ↻
            </li>
          )}
        </ol>
      </figure>
    );
  }
  if (diagram.kind === "compare") {
    const [a, b] = diagram.columns ?? ["", ""];
    return (
      <table className="w-full overflow-hidden rounded-lg bg-white text-sm">
        <caption className="sr-only">{diagram.title}</caption>
        <thead>
          <tr className={`text-left ${tone.head}`}>
            <th scope="col" className="w-1/2 px-2 py-1.5">{a}</th>
            <th scope="col" className="px-2 py-1.5">{b}</th>
          </tr>
        </thead>
        <tbody>
          {diagram.items.map((item, i) => (
            <tr key={i} className="border-t border-slate-100 align-top">
              <td className="px-2 py-1.5">{item.label}</td>
              <td className="px-2 py-1.5">{item.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-1.5">
      <li className="sr-only">{diagram.title}</li>
      {diagram.items.map((item, i) => (
        <li key={i} className="rounded-lg bg-white px-2.5 py-1.5 text-xs leading-snug text-slate-800">
          <p className={`font-semibold ${tone.chip}`}>
            {item.emoji && <span aria-hidden className="mr-1">{item.emoji}</span>}
            {item.label}
          </p>
          {item.detail && <p>{item.detail}</p>}
        </li>
      ))}
    </ul>
  );
}
